import { createHash } from "node:crypto";
import * as cheerio from "cheerio";
import type { RedirectHop } from "./net/safe-fetch";
import type { JsonLdBlock, PageImage, PageLink, PageSignals } from "./types";

const MAX_BODY_TEXT = 40_000;
const MAX_LINKS = 400;
const MAX_IMAGES = 120;

const sameSite = (a: string, b: string) => a.replace(/^www\./, "") === b.replace(/^www\./, "");

function normalizeUrl(href: string, base: string): string | null {
  try {
    const url = new URL(href, base);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    url.hash = "";
    return url.toString();
  } catch {
    return null;
  }
}

function dimension(value: string | undefined): number | null {
  if (!value) return null;
  const n = parseInt(value, 10);
  return Number.isFinite(n) && n > 0 ? n : null;
}

function jsonLdTypes(node: unknown, out: Set<string>): void {
  if (Array.isArray(node)) return node.forEach((n) => jsonLdTypes(n, out));
  if (!node || typeof node !== "object") return;
  const obj = node as Record<string, unknown>;
  const type = obj["@type"];
  if (typeof type === "string") out.add(type);
  else if (Array.isArray(type)) type.filter((t): t is string => typeof t === "string").forEach((t) => out.add(t));
  if (obj["@graph"]) jsonLdTypes(obj["@graph"], out);
}

export interface FetchedPage {
  requestedUrl: string;
  finalUrl: string;
  status: number | null;
  redirects: RedirectHop[];
  headers: Headers | null;
  html: string | null;
  bytes: number;
  truncated: boolean;
  ttfbMs: number | null;
  fetchError: string | null;
}

const EMPTY_COUNTS = { h1: 0, h2: 0, h3: 0, h4: 0, h5: 0, h6: 0 };

/** Turns a fetched page into structured signals. Pure: no network, no clock. */
export function extractPage(page: FetchedPage): PageSignals {
  const headers = page.headers;
  const contentType = headers?.get("content-type") ?? null;
  const xRobotsTag = headers?.get("x-robots-tag") ?? null;

  const base: PageSignals = {
    url: page.requestedUrl,
    finalUrl: page.finalUrl,
    status: page.status,
    redirects: page.redirects,
    contentType,
    ttfbMs: page.ttfbMs,
    htmlBytes: page.bytes,
    truncated: page.truncated,
    headers: { contentEncoding: headers?.get("content-encoding") ?? null, cacheControl: headers?.get("cache-control") ?? null, xRobotsTag, lastModified: headers?.get("last-modified") ?? null },
    fetchError: page.fetchError,
    lang: null, charset: null, viewport: null, title: null, metaDescription: null, metaRobots: null, canonical: null,
    indexable: !(xRobotsTag ?? "").toLowerCase().includes("noindex"),
    hasFavicon: false,
    h1: [], h2: [], headingLevels: [], headingCounts: { ...EMPTY_COUNTS },
    wordCount: 0, textHash: "", bodyText: "",
    og: {}, twitter: {}, hreflang: [], jsonLd: [],
    images: [], links: [], mixedContent: [],
    scripts: { total: 0, external: 0, renderBlocking: 0 },
    crawlDepth: 0, inboundLinks: 0,
  };

  if (page.html === null || !(contentType ?? "").includes("html")) return base;

  const $ = cheerio.load(page.html);
  const baseHref = $("base[href]").first().attr("href");
  const baseUrl = baseHref ? (normalizeUrl(baseHref, page.finalUrl) ?? page.finalUrl) : page.finalUrl;
  const pageHost = new URL(page.finalUrl).hostname;
  const isHttps = page.finalUrl.startsWith("https://");

  base.lang = $("html").attr("lang")?.trim() || null;
  base.charset = $("meta[charset]").attr("charset") ?? /charset=([\w-]+)/i.exec(contentType ?? "")?.[1] ?? null;
  base.viewport = $('meta[name="viewport"]').attr("content")?.trim() || null;
  base.title = $("head > title, title").first().text().replace(/\s+/g, " ").trim() || null;
  base.metaDescription = $('meta[name="description"]').attr("content")?.replace(/\s+/g, " ").trim() || null;
  base.metaRobots = $('meta[name="robots"]').attr("content")?.toLowerCase().trim() || null;
  const canonicalHref = $('link[rel="canonical"]').attr("href");
  base.canonical = canonicalHref ? normalizeUrl(canonicalHref, baseUrl) : null;
  base.indexable = base.indexable && !(base.metaRobots ?? "").includes("noindex");
  base.hasFavicon = $('link[rel~="icon"]').length > 0;

  // Headings, in document order.
  $("h1, h2, h3, h4, h5, h6").each((_, el) => {
    const level = Number(el.tagName.slice(1));
    base.headingLevels.push(level);
    base.headingCounts[`h${level}` as keyof typeof base.headingCounts]++;
    const text = $(el).text().replace(/\s+/g, " ").trim();
    if (level === 1 && base.h1.length < 10) base.h1.push(text);
    if (level === 2 && base.h2.length < 30) base.h2.push(text);
  });

  // Main text: prefer <main>/<article>; otherwise the body minus chrome.
  const scope = $("main").length ? $("main").first() : $("article").length ? $("article").first() : $("body").clone();
  scope.find("script, style, noscript, template, nav, footer, aside, header, svg, iframe").remove();
  const text = scope.text().replace(/\s+/g, " ").trim();
  base.wordCount = text ? text.split(" ").length : 0;
  base.bodyText = text.slice(0, MAX_BODY_TEXT);
  base.textHash = createHash("sha1").update(text.toLowerCase().slice(0, 100_000)).digest("hex");

  // Social tags.
  $('meta[property^="og:"]').each((_, el) => {
    base.og[($(el).attr("property") ?? "").slice(3)] = $(el).attr("content")?.trim() ?? "";
  });
  $('meta[name^="twitter:"]').each((_, el) => {
    base.twitter[($(el).attr("name") ?? "").slice(8)] = $(el).attr("content")?.trim() ?? "";
  });

  $('link[rel="alternate"][hreflang]').each((_, el) => {
    const href = normalizeUrl($(el).attr("href") ?? "", baseUrl);
    if (href) base.hreflang.push({ lang: ($(el).attr("hreflang") ?? "").trim(), href });
  });

  $('script[type="application/ld+json"]').each((_, el) => {
    const raw = $(el).contents().text().trim();
    if (!raw) return;
    try {
      const types = new Set<string>();
      jsonLdTypes(JSON.parse(raw), types);
      base.jsonLd.push({ types: [...types], valid: true } satisfies JsonLdBlock);
    } catch (error) {
      base.jsonLd.push({ types: [], valid: false, error: (error as Error).message.slice(0, 120) });
    }
  });

  // Images.
  const images: PageImage[] = [];
  $("img").each((_, el) => {
    if (images.length >= MAX_IMAGES) return;
    const src = $(el).attr("src") || $(el).attr("data-src") || "";
    if (!src || src.startsWith("data:")) return;
    const abs = normalizeUrl(src, baseUrl);
    if (!abs) return;
    const alt = $(el).attr("alt");
    images.push({
      src: abs,
      alt: alt === undefined ? null : alt,
      width: dimension($(el).attr("width")),
      height: dimension($(el).attr("height")),
      loading: $(el).attr("loading")?.toLowerCase() ?? null,
      hasSrcset: Boolean($(el).attr("srcset")),
    });
  });
  base.images = images;

  // Links.
  const links: PageLink[] = [];
  $("a[href]").each((_, el) => {
    if (links.length >= MAX_LINKS) return;
    const href = ($(el).attr("href") ?? "").trim();
    if (!href || href.startsWith("#") || /^(mailto:|tel:|javascript:|sms:)/i.test(href)) return;
    const abs = normalizeUrl(href, baseUrl);
    if (!abs) return;
    const text = ($(el).text().replace(/\s+/g, " ").trim() || $(el).find("img").first().attr("alt") || "").slice(0, 120);
    links.push({
      href: abs,
      text,
      rel: ($(el).attr("rel") ?? "").toLowerCase().split(/\s+/).filter(Boolean),
      target: $(el).attr("target")?.toLowerCase() ?? null,
      internal: sameSite(new URL(abs).hostname, pageHost),
    });
  });
  base.links = links;

  // Mixed content: http:// subresources on an https page.
  if (isHttps) {
    const mixed = new Set<string>();
    const check = (value: string | undefined) => {
      const abs = value ? normalizeUrl(value, baseUrl) : null;
      if (abs?.startsWith("http://")) mixed.add(abs);
    };
    $("img[src], script[src], iframe[src], video[src], audio[src], source[src], embed[src]").each((_, el) => check($(el).attr("src")));
    $('link[rel="stylesheet"][href]').each((_, el) => check($(el).attr("href")));
    base.mixedContent = [...mixed].slice(0, 20);
  }

  // Scripts: how many, and how many block rendering (in <head>, not async/defer/module).
  $("script[src]").each((_, el) => {
    base.scripts.total++;
    const src = normalizeUrl($(el).attr("src") ?? "", baseUrl);
    if (src && !sameSite(new URL(src).hostname, pageHost)) base.scripts.external++;
    const inHead = $(el).parents("head").length > 0;
    const type = ($(el).attr("type") ?? "").toLowerCase();
    if (inHead && $(el).attr("async") === undefined && $(el).attr("defer") === undefined && type !== "module") base.scripts.renderBlocking++;
  });

  return base;
}
