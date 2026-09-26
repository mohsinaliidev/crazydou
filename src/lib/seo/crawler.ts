import dns from "node:dns";
import tls from "node:tls";
import { extractPage, type FetchedPage } from "./page-extract";
import { blocksEverything, groupFor, isAllowed, parseRobots, type RobotsFile } from "./robots";
import { parseSitemap } from "./sitemap";
import { CRAWLER_USER_AGENT, FetchError, safeFetch } from "./net/safe-fetch";
import { isPublicAddress } from "./net/ip-guard";
import type { PageSignals, RobotsInfo, SiteSignals, SitemapInfo, TlsInfo } from "./types";

export interface CrawlOptions {
  maxPages?: number;
  concurrency?: number;
  /** Pause between requests per worker; raised automatically to the site's Crawl-delay. */
  delayMs?: number;
  /** Hard wall-clock cap for the whole crawl. */
  budgetMs?: number;
  onProgress?: (crawled: number, limit: number) => void;
  /** Tests only. */
  allowPrivateNetworks?: boolean;
}

export interface CrawlResult {
  pages: PageSignals[];
  site: SiteSignals;
}

export class CrawlFailedError extends Error {
  constructor(message: string, readonly code?: string) {
    super(message);
    this.name = "CrawlFailedError";
  }
}

const NON_HTML_EXTENSIONS = /\.(jpe?g|png|gif|webp|avif|svg|ico|pdf|zip|gz|rar|7z|mp3|mp4|mov|avi|wmv|webm|css|js|json|xml|txt|woff2?|ttf|eot|docx?|xlsx?|pptx?|csv|apk|dmg|exe)$/i;
const TRACKING_PARAMS = /^(utm_|fbclid|gclid|msclkid|mc_|_ga|ref$|source$)/i;
const IMPORTANT_PATHS = ["/", "/blog", "/products", "/product", "/services", "/about", "/contact", "/shop", "/pricing", "/category"];

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Canonical identity of a URL for de-duplication: no fragment, no tracking params, no trailing slash. */
export function crawlKey(input: string): string {
  const url = new URL(input);
  const params = [...url.searchParams.entries()].filter(([k]) => !TRACKING_PARAMS.test(k)).sort(([a], [b]) => a.localeCompare(b));
  const query = params.length ? `?${params.map(([k, v]) => `${k}=${v}`).join("&")}` : "";
  const path = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, "") : "/";
  return `${url.protocol}//${url.hostname.replace(/^www\./, "")}${url.port ? `:${url.port}` : ""}${path}${query}`;
}

function toFetched(url: string, response: Awaited<ReturnType<typeof safeFetch>> | null, error: unknown): FetchedPage {
  if (!response) {
    return {
      requestedUrl: url, finalUrl: url, status: null, redirects: [], headers: null, html: null, bytes: 0, truncated: false, ttfbMs: null,
      fetchError: error instanceof FetchError ? error.message : "Couldn't fetch this page",
    };
  }
  return {
    requestedUrl: url, finalUrl: response.url, status: response.status, redirects: response.redirects, headers: response.headers,
    html: response.body, bytes: response.bytes, truncated: response.truncated, ttfbMs: response.ttfbMs, fetchError: null,
  };
}

/** Fetches and analyzes a single page — used by on-demand features (link suggestions, fix generation). */
export async function fetchPageSignals(url: string, opts: { allowPrivateNetworks?: boolean } = {}): Promise<PageSignals> {
  try {
    const response = await safeFetch(url, { allowPrivateNetworks: opts.allowPrivateNetworks });
    return extractPage(toFetched(url, response, null));
  } catch (error) {
    return extractPage(toFetched(url, null, error));
  }
}

async function fetchText(url: string, opts: { allowPrivateNetworks?: boolean }, maxBytes = 1_000_000) {
  try {
    const res = await safeFetch(url, { timeoutMs: 8_000, maxBytes, allowPrivateNetworks: opts.allowPrivateNetworks });
    return res;
  } catch {
    return null;
  }
}

async function inspectRobots(origin: string, opts: { allowPrivateNetworks?: boolean }): Promise<{ info: RobotsInfo; file: RobotsFile | null }> {
  const res = await fetchText(`${origin}/robots.txt`, opts, 500_000);
  const present = Boolean(res && res.status === 200 && (res.headers.get("content-type") ?? "").includes("text") && !/<html/i.test(res.body ?? ""));
  if (!res || !present) {
    return { file: null, info: { present: false, status: res?.status ?? null, blocksAllCrawlers: false, blocksOurCrawler: false, sitemaps: [], invalidLines: [], blockedImportantPaths: [] } };
  }
  const file = parseRobots(res.body ?? "");
  const blockedImportantPaths = IMPORTANT_PATHS.filter((p) => p !== "/" && !isAllowed(file, CRAWLER_USER_AGENT, p) && !isAllowed(file, "Googlebot", p));
  return {
    file,
    info: {
      present: true,
      status: res.status,
      blocksAllCrawlers: blocksEverything(file, "*") || blocksEverything(file, "Googlebot"),
      blocksOurCrawler: blocksEverything(file, CRAWLER_USER_AGENT),
      sitemaps: file.sitemaps,
      invalidLines: file.invalidLines.slice(0, 10),
      blockedImportantPaths,
    },
  };
}

async function discoverSitemap(origin: string, robots: RobotsInfo, opts: { allowPrivateNetworks?: boolean }) {
  const candidates = [...robots.sitemaps, `${origin}/sitemap.xml`, `${origin}/sitemap_index.xml`];
  const problems: string[] = [];
  for (const candidate of [...new Set(candidates)]) {
    const res = await fetchText(candidate, opts, 5_000_000);
    if (!res || res.status !== 200 || !res.body) continue;
    const root = parseSitemap(res.body);
    if (root.kind === "invalid") {
      problems.push(...root.problems);
      continue;
    }

    const urls: { url: string; lastmod?: string }[] = [];
    if (root.kind === "urlset") {
      urls.push(...root.entries);
      problems.push(...root.problems);
    } else {
      // A sitemap index: read a bounded number of children.
      for (const child of root.children.slice(0, 5)) {
        const childRes = await fetchText(child, opts, 5_000_000);
        if (!childRes || childRes.status !== 200 || !childRes.body) {
          problems.push(`Child sitemap ${child} didn't load (${childRes?.status ?? "no response"}).`);
          continue;
        }
        const parsed = parseSitemap(childRes.body);
        urls.push(...parsed.entries);
        problems.push(...parsed.problems.map((p) => `${child}: ${p}`));
      }
    }
    return { url: candidate, urls: urls.slice(0, 5000), problems, declaredInRobots: robots.sitemaps.includes(candidate) };
  }
  return { url: null, urls: [] as { url: string; lastmod?: string }[], problems, declaredInRobots: false };
}

// The certificate check opens its own TLS socket, so it needs the same
// "public addresses only" rule as every other outbound request.
function guardedLookup(hostname: string, options: dns.LookupOptions, callback: (...args: unknown[]) => void, allowPrivate: boolean) {
  dns.lookup(hostname, { ...options, all: true }, (err, addresses) => {
    if (err) return callback(err);
    const list = addresses as dns.LookupAddress[];
    if (!allowPrivate && list.some((a) => !isPublicAddress(a.address))) return callback(new Error("Refusing to connect to a non-public address"));
    if (options.all) callback(null, list);
    else callback(null, list[0].address, list[0].family);
  });
}

function inspectTls(hostname: string, port: number, allowPrivate: boolean): Promise<TlsInfo> {
  return new Promise((resolve) => {
    const failed = (error: string): TlsInfo => ({ checked: true, valid: null, error, daysUntilExpiry: null, issuer: null, validTo: null });
    let settled = false;
    const done = (info: TlsInfo) => {
      if (!settled) {
        settled = true;
        resolve(info);
      }
    };
    const socket = tls.connect({
      host: hostname, port, servername: hostname, rejectUnauthorized: false, timeout: 8_000,
      lookup: ((h: string, o: dns.LookupOptions, cb: (...args: unknown[]) => void) => guardedLookup(h, o, cb, allowPrivate)) as never,
    });
    socket.once("secureConnect", () => {
      const cert = socket.getPeerCertificate();
      const validTo = cert?.valid_to ? new Date(cert.valid_to) : null;
      const daysUntilExpiry = validTo ? Math.floor((validTo.getTime() - Date.now()) / 86_400_000) : null;
      const issuer = Array.isArray(cert?.issuer?.O) ? cert.issuer.O[0] : (cert?.issuer?.O ?? cert?.issuer?.CN ?? null);
      done({
        checked: true,
        valid: socket.authorized,
        error: socket.authorized ? null : String(socket.authorizationError),
        daysUntilExpiry,
        issuer: issuer ? String(issuer) : null,
        validTo: validTo?.toISOString() ?? null,
      });
      socket.end();
    });
    socket.once("timeout", () => {
      done(failed("Timed out"));
      socket.destroy();
    });
    socket.once("error", (e) => done(failed(e.message)));
  });
}

async function pool<T>(items: T[], concurrency: number, worker: (item: T) => Promise<void>) {
  let index = 0;
  await Promise.all(
    Array.from({ length: Math.min(concurrency, items.length) }, async () => {
      while (index < items.length) await worker(items[index++]);
    })
  );
}

export async function crawlSite(origin: string, opts: CrawlOptions = {}): Promise<CrawlResult> {
  const maxPages = opts.maxPages ?? 50;
  const concurrency = opts.concurrency ?? 4;
  const budgetMs = opts.budgetMs ?? 8 * 60_000;
  const priv = { allowPrivateNetworks: opts.allowPrivateNetworks };
  const started = Date.now();
  const originUrl = new URL(origin);
  const usesHttps = originUrl.protocol === "https:";

  // --- Site-level facts first: they shape the crawl (robots) and explain failures (TLS, DNS).
  const [robotsResult, tlsInfo] = await Promise.all([
    inspectRobots(origin, priv),
    usesHttps
      ? inspectTls(originUrl.hostname, Number(originUrl.port) || 443, Boolean(opts.allowPrivateNetworks))
      : Promise.resolve<TlsInfo>({ checked: false, valid: null, error: null, daysUntilExpiry: null, issuer: null, validTo: null }),
  ]);
  const robotsFile = robotsResult.file;
  const ourGroup = robotsFile ? groupFor(robotsFile, CRAWLER_USER_AGENT) : null;
  const delayMs = Math.max(opts.delayMs ?? 150, Math.min(5_000, (ourGroup?.crawlDelay ?? 0) * 1000));

  const sitemap = await discoverSitemap(origin, robotsResult.info, priv);

  // --- The crawl: link discovery first, then sitemap URLs to fill the budget (that's how unlinked pages get found).
  const seen = new Set<string>();
  const queue: { url: string; depth: number; via: "link" | "sitemap" }[] = [];
  const pages: PageSignals[] = [];
  const sitemapOnly = new Set<string>();
  let skippedForBudget = 0;

  const enqueue = (url: string, depth: number, via: "link" | "sitemap") => {
    let key: string;
    try {
      key = crawlKey(url);
    } catch {
      return;
    }
    if (seen.has(key)) return;
    const parsed = new URL(url);
    if (parsed.hostname.replace(/^www\./, "") !== originUrl.hostname.replace(/^www\./, "")) return;
    if (NON_HTML_EXTENSIONS.test(parsed.pathname)) return;
    if (!isAllowed(robotsFile, CRAWLER_USER_AGENT, parsed.pathname + parsed.search)) return;
    seen.add(key);
    if (via === "sitemap") sitemapOnly.add(key);
    queue.push({ url, depth, via });
  };

  enqueue(`${origin}/`, 0, "link");
  let fetched = 0;
  let active = 0; // pages being fetched right now — they may still discover links
  let sitemapSeeded = false;
  let homepageHeaders: Headers | null = null;

  const worker = async () => {
    for (;;) {
      if (Date.now() - started > budgetMs) return;
      if (fetched >= maxPages) return;
      const next = queue.shift();
      if (!next) {
        // Other workers are mid-fetch and may still add links: wait rather than quit early.
        if (active > 0) {
          await sleep(40);
          continue;
        }
        // Link frontier exhausted — top up from the sitemap once.
        if (!sitemapSeeded) {
          sitemapSeeded = true;
          sitemap.urls.forEach((u) => enqueue(u.url, -1, "sitemap"));
          if (queue.length > 0) continue;
        }
        return;
      }
      fetched++;
      active++;

      let response: Awaited<ReturnType<typeof safeFetch>> | null = null;
      let error: unknown = null;
      try {
        response = await safeFetch(next.url, { maxBytes: 2 * 1024 * 1024, timeoutMs: 12_000, allowPrivateNetworks: opts.allowPrivateNetworks });
      } catch (e) {
        error = e;
      }
      const signals = extractPage(toFetched(next.url, response, error));
      signals.crawlDepth = next.depth;
      pages.push(signals);
      if (next.depth === 0 && response) homepageHeaders = response.headers;
      opts.onProgress?.(pages.length, maxPages);

      for (const link of signals.links) if (link.internal) enqueue(link.href, next.depth + 1, "link");
      // A redirect to another same-site URL is also a discovery.
      if (signals.finalUrl !== signals.url) enqueue(signals.finalUrl, next.depth, "link");

      active--;
      await sleep(delayMs);
    }
  };
  await Promise.all(Array.from({ length: concurrency }, worker));
  skippedForBudget = queue.length;

  if (pages.length === 0 || (pages[0].fetchError && pages.every((p) => p.fetchError))) {
    const reason = pages[0]?.fetchError ?? "The site didn't respond";
    throw new CrawlFailedError(`Couldn't reach ${origin}: ${reason}`);
  }

  // --- Link graph: inbound links among crawled pages, sitemap-only pages marked.
  const byKey = new Map<string, PageSignals>();
  for (const page of pages) {
    for (const url of [page.url, page.finalUrl]) {
      try {
        byKey.set(crawlKey(url), page);
      } catch {
        /* unparseable — skip */
      }
    }
  }
  const inbound = new Map<PageSignals, Set<string>>();
  for (const page of pages) {
    for (const link of page.links) {
      if (!link.internal) continue;
      let target: PageSignals | undefined;
      try {
        target = byKey.get(crawlKey(link.href));
      } catch {
        continue;
      }
      if (!target || target === page) continue;
      (inbound.get(target) ?? inbound.set(target, new Set()).get(target)!).add(page.finalUrl);
    }
  }
  for (const page of pages) {
    page.inboundLinks = inbound.get(page)?.size ?? 0;
    if (sitemapOnly.has(crawlKey(page.url)) && page.inboundLinks === 0) page.crawlDepth = -1; // discovered only via the sitemap
  }

  // --- Sitemap validation: compare against what we crawled, sample what we didn't.
  const sitemapKeys = new Set(sitemap.urls.map((u) => { try { return crawlKey(u.url); } catch { return u.url; } }));
  const badUrls: SitemapInfo["badUrls"] = [];
  const toSample = sitemap.urls.filter((u) => { try { return !byKey.has(crawlKey(u.url)); } catch { return false; } }).slice(0, 20);
  for (const page of pages) {
    if (!sitemapKeys.has(crawlKey(page.url)) && !sitemapKeys.has(crawlKey(page.finalUrl))) continue;
    if (page.status !== 200) badUrls.push({ url: page.url, status: page.status, note: `Listed in the sitemap but returns ${page.status ?? "no response"}` });
    else if (page.finalUrl !== page.url && crawlKey(page.finalUrl) !== crawlKey(page.url)) badUrls.push({ url: page.url, status: 200, note: `Listed in the sitemap but redirects to ${page.finalUrl}` });
    else if (!page.indexable) badUrls.push({ url: page.url, status: 200, note: "Listed in the sitemap but marked noindex" });
    else if (page.canonical && crawlKey(page.canonical) !== crawlKey(page.finalUrl)) badUrls.push({ url: page.url, status: 200, note: `Listed in the sitemap but its canonical points to ${page.canonical}` });
  }
  await pool(toSample, 4, async (entry) => {
    try {
      const res = await safeFetch(entry.url, { method: "HEAD", timeoutMs: 8_000, allowPrivateNetworks: opts.allowPrivateNetworks });
      if (res.status !== 200) badUrls.push({ url: entry.url, status: res.status, note: `Listed in the sitemap but returns ${res.status}` });
      else if (res.redirects.length > 0) badUrls.push({ url: entry.url, status: 200, note: `Listed in the sitemap but redirects to ${res.url}` });
    } catch {
      badUrls.push({ url: entry.url, status: null, note: "Listed in the sitemap but couldn't be fetched" });
    }
  });
  const missingFromSitemap = sitemap.url
    ? pages.filter((p) => p.status === 200 && p.indexable && (!p.canonical || crawlKey(p.canonical) === crawlKey(p.finalUrl)) && !sitemapKeys.has(crawlKey(p.finalUrl))).map((p) => p.finalUrl).slice(0, 25)
    : [];

  // --- External links: verify a bounded sample.
  const externalUrls = [...new Set(pages.flatMap((p) => p.links.filter((l) => !l.internal).map((l) => l.href)))].slice(0, 40);
  const externalLinkStatuses: SiteSignals["externalLinkStatuses"] = [];
  await pool(externalUrls, 5, async (url) => {
    try {
      let res = await safeFetch(url, { method: "HEAD", timeoutMs: 7_000, allowPrivateNetworks: opts.allowPrivateNetworks });
      // Plenty of servers reject HEAD; retry once with GET before calling a link broken.
      if (res.status === 405 || res.status === 403 || res.status === 501) res = await safeFetch(url, { timeoutMs: 7_000, maxBytes: 50_000, allowPrivateNetworks: opts.allowPrivateNetworks });
      externalLinkStatuses.push({ url, status: res.status, redirected: res.redirects.length > 0 });
    } catch {
      externalLinkStatuses.push({ url, status: null, redirected: false });
    }
  });

  // --- Image weights: a bounded sample (largest-impact pages first).
  const imageSizes = new Map<string, { size: number | null; type: string | null }>();
  const imageUrls = [...new Set(pages.flatMap((p) => p.images.map((i) => i.src)))].slice(0, 40);
  await pool(imageUrls, 5, async (src) => {
    try {
      const res = await safeFetch(src, { method: "HEAD", timeoutMs: 6_000, allowPrivateNetworks: opts.allowPrivateNetworks });
      const length = Number(res.headers.get("content-length"));
      imageSizes.set(src, { size: Number.isFinite(length) && length > 0 ? length : null, type: res.headers.get("content-type") });
    } catch {
      imageSizes.set(src, { size: null, type: null });
    }
  });
  for (const page of pages) {
    for (const image of page.images) {
      const info = imageSizes.get(image.src);
      if (info) {
        image.sizeBytes = info.size;
        image.contentType = info.type;
      }
    }
  }

  // --- http → https and www/apex canonicalization.
  let httpRedirectsToHttps: boolean | null = null;
  if (usesHttps) {
    try {
      const res = await safeFetch(`http://${originUrl.host}/`, { method: "HEAD", timeoutMs: 6_000, allowPrivateNetworks: opts.allowPrivateNetworks });
      httpRedirectsToHttps = res.url.startsWith("https://");
    } catch {
      httpRedirectsToHttps = null;
    }
  }
  let wwwCanonicalized: boolean | null = null;
  try {
    const altHost = originUrl.hostname.startsWith("www.") ? originUrl.hostname.slice(4) : `www.${originUrl.hostname}`;
    const res = await safeFetch(`${originUrl.protocol}//${altHost}/`, { method: "HEAD", timeoutMs: 6_000, allowPrivateNetworks: opts.allowPrivateNetworks });
    wwwCanonicalized = new URL(res.url).hostname === originUrl.hostname;
  } catch {
    wwwCanonicalized = null; // the alternate host doesn't resolve — not necessarily a problem
  }

  const header = (name: string) => (homepageHeaders as Headers | null)?.get(name) ?? null;
  const site: SiteSignals = {
    origin,
    usesHttps,
    httpRedirectsToHttps,
    wwwCanonicalized,
    robots: robotsResult.info,
    sitemap: {
      found: Boolean(sitemap.url),
      url: sitemap.url,
      declaredInRobots: sitemap.declaredInRobots,
      urlCount: sitemap.urls.length,
      problems: sitemap.problems.slice(0, 10),
      badUrls: badUrls.slice(0, 25),
      sampled: toSample.length + pages.filter((p) => sitemapKeys.has(crawlKey(p.url))).length,
      missingFromSitemap,
    },
    tls: tlsInfo,
    homepageHeaders: {
      strictTransportSecurity: header("strict-transport-security"),
      contentSecurityPolicy: header("content-security-policy"),
      xFrameOptions: header("x-frame-options"),
      xContentTypeOptions: header("x-content-type-options"),
      referrerPolicy: header("referrer-policy"),
    },
    externalLinkStatuses,
    crawlLimit: maxPages,
    crawlTruncated: skippedForBudget > 0,
  };

  return { pages, site };
}
