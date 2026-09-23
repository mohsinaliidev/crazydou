import * as cheerio from "cheerio";

const USER_AGENT = "CrazyDouBot/1.0 (+https://github.com/mohsinaliidev/crazydou)";
const FETCH_TIMEOUT_MS = 10_000;
const MAX_EXTERNAL_LINK_CHECKS = 25;

export interface CrawledLink {
  targetUrl: string;
  anchorText: string | null;
  type: "INTERNAL" | "EXTERNAL";
  relAttributes: string[];
  status: "OK" | "BROKEN" | "REDIRECT";
}

export interface HeadingCounts {
  h1: number;
  h2: number;
  h3: number;
  h4: number;
  h5: number;
  h6: number;
}

export interface CrawledImage {
  src: string;
  alt: string | null;
  hasLazyLoading: boolean;
}

export interface CrawledPage {
  url: string;
  statusCode: number | null;
  title: string | null;
  metaDescription: string | null;
  headings: HeadingCounts;
  wordCount: number;
  bodyText: string;
  canonicalUrl: string | null;
  indexable: boolean;
  hasViewportMeta: boolean;
  lastModified: string | null;
  crawlDepth: number;
  links: CrawledLink[];
  images: CrawledImage[];
}

export interface SiteTechnicalSignals {
  usesHttps: boolean;
  httpRedirectsToHttps: boolean | null;
  hasSitemap: boolean;
  homepageSecurityHeaders: {
    strictTransportSecurity: boolean;
    xContentTypeOptions: boolean;
    xFrameOptions: boolean;
  };
  /** true if www and non-www both resolve to the same canonical version */
  wwwCanonicalized: boolean | null;
}

export interface CrawlResult {
  pages: CrawledPage[];
  externalLinks: CrawledLink[];
  technical: SiteTechnicalSignals;
}

/**
 * A same-origin breadth-first crawl using plain fetch + cheerio, not a full
 * browser — this only needs the HTML document to audit meta tags, headings,
 * links and word count. Core Web Vitals (which do need real rendering) are
 * a separate, later concern that will use headless Chromium on the VPS.
 */
export async function crawlWebsite(
  startUrl: string,
  opts: { maxPages?: number } = {}
): Promise<CrawlResult> {
  const maxPages = opts.maxPages ?? 25;
  const origin = new URL(startUrl).origin;

  const disallowedPrefixes = await fetchRobotsDisallowRules(origin);

  const visited = new Set<string>();
  const queue: { url: string; depth: number }[] = [{ url: normalizeUrl(startUrl), depth: 0 }];
  const pages: CrawledPage[] = [];
  const externalLinkMap = new Map<string, CrawledLink>();

  while (queue.length > 0 && pages.length < maxPages) {
    const next = queue.shift();
    if (!next) break;
    const { url, depth } = next;

    if (visited.has(url)) continue;
    visited.add(url);

    if (isDisallowed(url, origin, disallowedPrefixes)) continue;

    const page = await fetchAndParsePage(url, depth, origin);
    pages.push(page);

    for (const link of page.links) {
      if (link.type === "EXTERNAL") {
        if (!externalLinkMap.has(link.targetUrl)) {
          externalLinkMap.set(link.targetUrl, link);
        }
      } else if (!visited.has(link.targetUrl) && pages.length + queue.length < maxPages) {
        queue.push({ url: link.targetUrl, depth: depth + 1 });
      }
    }
  }

  const externalLinks = Array.from(externalLinkMap.values()).slice(0, MAX_EXTERNAL_LINK_CHECKS);
  await Promise.all(
    externalLinks.map(async (link) => {
      link.status = await checkLinkStatus(link.targetUrl);
    })
  );

  const technical = await gatherSiteTechnicalSignals(origin);

  return { pages, externalLinks, technical };
}

async function gatherSiteTechnicalSignals(origin: string): Promise<SiteTechnicalSignals> {
  const usesHttps = origin.startsWith("https://");

  let httpRedirectsToHttps: boolean | null = null;
  if (usesHttps) {
    try {
      const httpUrl = origin.replace(/^https:\/\//, "http://");
      const response = await timedFetch(httpUrl);
      httpRedirectsToHttps = response.url.startsWith("https://");
    } catch {
      httpRedirectsToHttps = null; // couldn't verify (e.g. no plain-HTTP listener)
    }
  }

  let hasSitemap = false;
  try {
    const response = await timedFetch(`${origin}/sitemap.xml`);
    hasSitemap = response.ok;
  } catch {
    hasSitemap = false;
  }

  const homepageSecurityHeaders = {
    strictTransportSecurity: false,
    xContentTypeOptions: false,
    xFrameOptions: false,
  };
  try {
    const response = await timedFetch(origin);
    homepageSecurityHeaders.strictTransportSecurity = response.headers.has(
      "strict-transport-security"
    );
    homepageSecurityHeaders.xContentTypeOptions = response.headers.has("x-content-type-options");
    homepageSecurityHeaders.xFrameOptions = response.headers.has("x-frame-options");
  } catch {
    // leave defaults (all false) if the homepage can't be re-fetched
  }

  let wwwCanonicalized: boolean | null = null;
  try {
    const url = new URL(origin);
    const altHost = url.hostname.startsWith("www.")
      ? url.hostname.slice(4)
      : `www.${url.hostname}`;
    const altOrigin = `${url.protocol}//${altHost}`;
    const response = await timedFetch(altOrigin);
    const finalHost = new URL(response.url).hostname;
    wwwCanonicalized = finalHost === url.hostname;
  } catch {
    wwwCanonicalized = null; // the alternate host doesn't resolve at all — not necessarily a problem
  }

  return {
    usesHttps,
    httpRedirectsToHttps,
    hasSitemap,
    homepageSecurityHeaders,
    wwwCanonicalized,
  };
}

/** Exported for on-demand single-page analysis (link suggestions, FAQ generation) outside a full crawl. */
export async function fetchSinglePage(url: string): Promise<CrawledPage> {
  return fetchAndParsePage(url, 0, new URL(url).origin);
}

async function fetchAndParsePage(
  url: string,
  depth: number,
  origin: string
): Promise<CrawledPage> {
  try {
    const response = await timedFetch(url);
    const statusCode = response.status;
    const contentType = response.headers.get("content-type") ?? "";
    const xRobotsTag = response.headers.get("x-robots-tag") ?? "";

    if (!contentType.includes("text/html")) {
      return emptyPage(url, statusCode, depth);
    }

    const html = await response.text();
    const $ = cheerio.load(html);

    const title = $("title").first().text().trim() || null;
    const metaDescription = $('meta[name="description"]').attr("content")?.trim() || null;
    const headings: HeadingCounts = {
      h1: $("h1").length,
      h2: $("h2").length,
      h3: $("h3").length,
      h4: $("h4").length,
      h5: $("h5").length,
      h6: $("h6").length,
    };
    const metaRobots = $('meta[name="robots"]').attr("content")?.toLowerCase() ?? "";
    const indexable = !metaRobots.includes("noindex") && !xRobotsTag.toLowerCase().includes("noindex");

    const canonicalHref = $('link[rel="canonical"]').attr("href");
    const canonicalUrl = canonicalHref ? resolveUrl(canonicalHref, url) : null;

    const viewportContent = $('meta[name="viewport"]').attr("content") ?? "";
    const hasViewportMeta = viewportContent.includes("width=device-width");

    const lastModified = response.headers.get("last-modified");

    $("script, style, nav, footer").remove();
    const bodyText = $("body").text().replace(/\s+/g, " ").trim();
    const wordCount = bodyText ? bodyText.split(" ").length : 0;

    const links: CrawledLink[] = [];
    $("a[href]").each((_, el) => {
      const href = $(el).attr("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) {
        return;
      }
      const targetUrl = resolveUrl(href, url);
      if (!targetUrl) return;

      const rel = ($(el).attr("rel") ?? "").split(/\s+/).filter(Boolean);
      links.push({
        targetUrl,
        anchorText: $(el).text().trim() || null,
        type: new URL(targetUrl).origin === origin ? "INTERNAL" : "EXTERNAL",
        relAttributes: rel,
        status: "OK",
      });
    });

    const images: CrawledImage[] = [];
    $("img").each((_, el) => {
      const src = $(el).attr("src");
      if (!src) return;
      const alt = $(el).attr("alt");
      const loading = $(el).attr("loading");
      images.push({
        src: resolveUrl(src, url) ?? src,
        alt: alt === undefined ? null : alt,
        hasLazyLoading: loading === "lazy",
      });
    });

    return {
      url,
      statusCode,
      title,
      metaDescription,
      headings,
      wordCount,
      bodyText,
      canonicalUrl,
      indexable,
      hasViewportMeta,
      lastModified,
      crawlDepth: depth,
      links,
      images,
    };
  } catch {
    return emptyPage(url, null, depth);
  }
}

function emptyPage(url: string, statusCode: number | null, depth: number): CrawledPage {
  return {
    url,
    statusCode,
    title: null,
    metaDescription: null,
    headings: { h1: 0, h2: 0, h3: 0, h4: 0, h5: 0, h6: 0 },
    wordCount: 0,
    bodyText: "",
    canonicalUrl: null,
    indexable: false,
    hasViewportMeta: false,
    lastModified: null,
    crawlDepth: depth,
    links: [],
    images: [],
  };
}

async function checkLinkStatus(url: string): Promise<"OK" | "BROKEN" | "REDIRECT"> {
  try {
    const response = await timedFetch(url, "HEAD");
    if (response.redirected) return "REDIRECT";
    return response.ok ? "OK" : "BROKEN";
  } catch {
    return "BROKEN";
  }
}

async function timedFetch(url: string, method: "GET" | "HEAD" = "GET"): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    return await fetch(url, {
      method,
      redirect: "follow",
      signal: controller.signal,
      headers: { "User-Agent": USER_AGENT },
    });
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchRobotsDisallowRules(origin: string): Promise<string[]> {
  try {
    const response = await timedFetch(`${origin}/robots.txt`);
    if (!response.ok) return [];
    const text = await response.text();
    return parseRobotsTxt(text);
  } catch {
    return [];
  }
}

/**
 * Minimal robots.txt parser: reads Disallow rules under a User-agent: *
 * block. Doesn't handle wildcards, Allow overrides, or crawl-delay — good
 * enough to avoid crawling obviously-blocked paths; a full parser can
 * replace this once the audit module needs to report robots.txt issues
 * in detail (see Step 01 of the SEO spec).
 */
function parseRobotsTxt(text: string): string[] {
  const lines = text.split("\n").map((line) => line.trim());
  const disallowed: string[] = [];
  let inWildcardBlock = false;

  for (const line of lines) {
    const [rawKey, ...rest] = line.split(":");
    const key = rawKey?.toLowerCase().trim();
    const value = rest.join(":").trim();

    if (key === "user-agent") {
      inWildcardBlock = value === "*";
    } else if (key === "disallow" && inWildcardBlock && value) {
      disallowed.push(value);
    }
  }

  return disallowed;
}

function isDisallowed(url: string, origin: string, disallowedPrefixes: string[]): boolean {
  const path = url.startsWith(origin) ? url.slice(origin.length) || "/" : url;
  return disallowedPrefixes.some((prefix) => path.startsWith(prefix));
}

function resolveUrl(href: string, base: string): string | null {
  try {
    return normalizeUrl(new URL(href, base).toString());
  } catch {
    return null;
  }
}

function normalizeUrl(url: string): string {
  const parsed = new URL(url);
  parsed.hash = "";
  return parsed.toString();
}
