import type { PageSignals, SiteSignals } from "./types";
import type { RuleContext } from "./rules/types";

/** Builders for rule tests: a healthy page/site you then break in exactly the way a test needs. */
export function makePage(over: Partial<PageSignals> = {}): PageSignals {
  const url = over.url ?? "https://example.com/page";
  const slug = url.split("/").filter(Boolean).pop() ?? "home";
  return {
    url, finalUrl: over.finalUrl ?? url, status: 200, redirects: [], contentType: "text/html", ttfbMs: 200, htmlBytes: 5000, truncated: false,
    headers: { contentEncoding: "br", cacheControl: null, xRobotsTag: null, lastModified: null }, fetchError: null,
    lang: "en", charset: "utf-8", viewport: "width=device-width, initial-scale=1",
    title: `A good descriptive title for the ${slug} page`, metaDescription: `A reasonably useful description of the ${slug} page, long enough to be a real snippet for searchers.`,
    metaRobots: null, canonical: over.finalUrl ?? url, indexable: true, hasFavicon: true,
    h1: [`Main heading of ${slug}`], h2: ["Section"], headingLevels: [1, 2], headingCounts: { h1: 1, h2: 1, h3: 0, h4: 0, h5: 0, h6: 0 },
    wordCount: 600, textHash: `hash-${url}`, bodyText: "We fix leaks fast. Our team is local. Call us today. The work is neat and the price is fair. ".repeat(40),
    og: { title: "t", description: "d", image: "i" }, twitter: { card: "summary" }, hreflang: [], jsonLd: [{ types: ["Organization"], valid: true }],
    images: [], links: [], mixedContent: [], scripts: { total: 2, external: 0, renderBlocking: 0 },
    crawlDepth: 1, inboundLinks: 3,
    ...over,
  };
}

export function makeSite(over: Partial<SiteSignals> = {}): SiteSignals {
  return {
    origin: "https://example.com", usesHttps: true, httpRedirectsToHttps: true, wwwCanonicalized: true,
    robots: { present: true, status: 200, blocksAllCrawlers: false, blocksOurCrawler: false, sitemaps: ["https://example.com/sitemap.xml"], invalidLines: [], blockedImportantPaths: [] },
    sitemap: { found: true, url: "https://example.com/sitemap.xml", declaredInRobots: true, urlCount: 10, problems: [], badUrls: [], sampled: 5, missingFromSitemap: [] },
    tls: { checked: true, valid: true, error: null, daysUntilExpiry: 80, issuer: "Let's Encrypt", validTo: "2027-01-01T00:00:00Z" },
    homepageHeaders: { strictTransportSecurity: "max-age=31536000", contentSecurityPolicy: "default-src 'self'", xFrameOptions: "SAMEORIGIN", xContentTypeOptions: "nosniff", referrerPolicy: "strict-origin-when-cross-origin" },
    externalLinkStatuses: [], crawlLimit: 50, crawlTruncated: false,
    ...over,
  };
}

export function makeContext(pages: PageSignals[], over: Partial<RuleContext> & { site?: SiteSignals } = {}): RuleContext {
  const loaded = pages.filter((p) => p.status !== null && p.status >= 200 && p.status < 300);
  return {
    site: makeSite(), pages, loaded, indexable: loaded.filter((p) => p.indexable), lighthouse: null, nearDuplicates: [], focusKeywords: new Map(),
    homepage: pages.find((p) => { try { return new URL(p.url).pathname === "/"; } catch { return false; } }) ?? null,
    ...over,
  };
}
