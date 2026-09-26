import { describe, expect, it } from "vitest";
import { makeContext, makePage, makeSite } from "../testing";
import { ALL_RULES, ruleById, runRules } from "./index";
import type { RuleContext } from "./types";

const home = () => makePage({ url: "https://example.com/", crawlDepth: 0 });
const findings = (ruleId: string, ctx: RuleContext) => ruleById(ruleId)!.run(ctx);

describe("rule registry", () => {
  it("has unique, well-formed rules with plain-language guidance", () => {
    expect(ALL_RULES.length).toBeGreaterThanOrEqual(50);
    for (const rule of ALL_RULES) {
      expect(rule.id, rule.id).toMatch(/^[a-z]+\.[a-z0-9-]+$/);
      expect(rule.title.length, rule.id).toBeGreaterThan(5);
      expect(rule.why.length, rule.id).toBeGreaterThan(30);
      expect(rule.fix.length, rule.id).toBeGreaterThan(15);
    }
  });

  it("finds nothing wrong with a healthy site", () => {
    const pages = [home(), makePage({ url: "https://example.com/a" }), makePage({ url: "https://example.com/b" })];
    pages[0].links = [{ href: "https://example.com/a", text: "Our services", rel: [], target: null, internal: true }];
    const issues = runRules(makeContext(pages));
    expect(issues.map((i) => `${i.ruleId}: ${i.message}`)).toEqual([]);
  });

  it("survives a rule that throws", () => {
    const ctx = makeContext([home()]);
    // A hostile page: fields that crash naive code.
    (ctx.pages[0] as unknown as { links: unknown }).links = null;
    expect(() => runRules(ctx)).not.toThrow();
  });
});

describe("crawl rules", () => {
  it("reports server errors and failed fetches as critical, 404s under broken links", () => {
    const ctx = makeContext([home(), makePage({ url: "https://example.com/boom", status: 500 }), makePage({ url: "https://example.com/down", status: null, fetchError: "The request timed out" }), makePage({ url: "https://example.com/gone", status: 404 })]);
    ctx.pages[0].links = [{ href: "https://example.com/gone", text: "Gone", rel: [], target: null, internal: true }];
    expect(findings("crawl.server-error", ctx).map((f) => f.pageUrl)).toEqual(["https://example.com/boom", "https://example.com/down"]);
    const broken = findings("links.broken-internal", ctx);
    expect(broken).toHaveLength(1);
    expect(broken[0].message).toMatch(/Returns 404; linked from 1 page/);
  });

  it("describes redirect chains hop by hop and flags temporary redirects", () => {
    const chain = makePage({ url: "https://example.com/old", finalUrl: "https://example.com/new", redirects: [{ from: "https://example.com/old", to: "https://example.com/mid", status: 301 }, { from: "https://example.com/mid", to: "https://example.com/new", status: 302 }] });
    const single = makePage({ url: "https://example.com/tmp", finalUrl: "https://example.com/x", redirects: [{ from: "https://example.com/tmp", to: "https://example.com/x", status: 302 }] });
    const ctx = makeContext([home(), chain, single]);
    expect(findings("crawl.redirect-chain", ctx)[0].message).toMatch(/2 redirects.*\/old → \/mid → \/new/);
    expect(findings("crawl.temporary-redirect", ctx)).toHaveLength(1);
  });

  it("flags a noindexed homepage as critical and other noindex pages as informational", () => {
    const ctx = makeContext([makePage({ url: "https://example.com/", indexable: false }), makePage({ url: "https://example.com/thanks", indexable: false })]);
    expect(findings("crawl.homepage-noindex", ctx)).toHaveLength(1);
    expect(findings("crawl.noindex-page", ctx).map((f) => f.pageUrl)).toEqual(["https://example.com/thanks"]);
  });

  it("understands robots.txt and sitemap problems", () => {
    const site = makeSite({
      robots: { present: true, status: 200, blocksAllCrawlers: true, blocksOurCrawler: false, sitemaps: [], invalidLines: ["oops"], blockedImportantPaths: ["/blog"] },
      sitemap: { found: true, url: "https://example.com/sitemap.xml", declaredInRobots: false, urlCount: 3, problems: ["The sitemap lists no URLs."], badUrls: [{ url: "https://example.com/x", status: 404, note: "Listed in the sitemap but returns 404" }], sampled: 1, missingFromSitemap: ["https://example.com/a"] },
    });
    const ctx = makeContext([home()], { site });
    for (const id of ["crawl.robots-blocks-all", "crawl.robots-blocks-important", "crawl.robots-invalid", "crawl.sitemap-not-in-robots", "crawl.sitemap-invalid", "crawl.sitemap-bad-urls", "crawl.sitemap-missing-pages"]) {
      expect(findings(id, ctx).length, id).toBeGreaterThan(0);
    }
    const none = makeContext([home()], { site: makeSite({ robots: { ...makeSite().robots, present: false }, sitemap: { ...makeSite().sitemap, found: false } }) });
    expect(findings("crawl.robots-missing", none)).toHaveLength(1);
    expect(findings("crawl.sitemap-missing", none)).toHaveLength(1);
  });

  it("finds orphan and deep pages, but not on tiny crawls", () => {
    const pages = [home(), makePage({ url: "https://example.com/a" }), makePage({ url: "https://example.com/orphan", inboundLinks: 0, crawlDepth: -1 }), makePage({ url: "https://example.com/deep", crawlDepth: 5 })];
    const ctx = makeContext(pages);
    expect(findings("crawl.orphan-page", ctx).map((f) => f.pageUrl)).toEqual(["https://example.com/orphan"]);
    expect(findings("crawl.orphan-page", ctx)[0].message).toMatch(/only in the sitemap/);
    expect(findings("crawl.deep-page", ctx)).toHaveLength(1);
    expect(findings("crawl.orphan-page", makeContext(pages.slice(0, 2)))).toEqual([]);
  });

  it("checks canonicals", () => {
    const missing = makePage({ url: "https://example.com/a", canonical: null });
    const elsewhere = makePage({ url: "https://example.com/b", canonical: "https://example.com/a" });
    const broken = makePage({ url: "https://example.com/c", canonical: "https://example.com/dead" });
    const dead = makePage({ url: "https://example.com/dead", status: 404 });
    const ctx = makeContext([home(), missing, elsewhere, broken, dead]);
    expect(findings("crawl.canonical-missing", ctx).map((f) => f.pageUrl)).toEqual(["https://example.com/a"]);
    expect(findings("crawl.canonical-elsewhere", ctx).map((f) => f.pageUrl)).toContain("https://example.com/b");
    expect(findings("crawl.canonical-broken", ctx).map((f) => f.pageUrl)).toEqual(["https://example.com/c"]);
  });
});

describe("on-page rules", () => {
  it("catches missing, duplicate and badly sized titles and descriptions", () => {
    const pages = [
      makePage({ url: "https://example.com/a", title: null, metaDescription: null }),
      makePage({ url: "https://example.com/b", title: "Same Title For Two Pages Here Ok", metaDescription: "Same description shared by two pages, written at a decent length for a snippet." }),
      makePage({ url: "https://example.com/c", title: "Same Title For Two Pages Here Ok", metaDescription: "Same description shared by two pages, written at a decent length for a snippet." }),
      makePage({ url: "https://example.com/d", title: "Short", metaDescription: "Tiny" }),
      makePage({ url: "https://example.com/e", title: "An extremely long page title that just keeps on going well beyond what any search engine would show", metaDescription: "x".repeat(200) }),
    ];
    const ctx = makeContext(pages);
    expect(findings("onpage.title-missing", ctx)).toHaveLength(1);
    expect(findings("onpage.title-duplicate", ctx)).toHaveLength(2);
    expect(findings("onpage.title-length", ctx).map((f) => f.pageUrl)).toEqual(["https://example.com/d", "https://example.com/e"]);
    expect(findings("onpage.description-missing", ctx)).toHaveLength(1);
    expect(findings("onpage.description-duplicate", ctx)).toHaveLength(2);
    expect(findings("onpage.description-length", ctx)).toHaveLength(2);
  });

  it("checks headings", () => {
    const pages = [
      makePage({ url: "https://example.com/none", headingCounts: { h1: 0, h2: 1, h3: 0, h4: 0, h5: 0, h6: 0 }, h1: [] }),
      makePage({ url: "https://example.com/many", headingCounts: { h1: 3, h2: 1, h3: 0, h4: 0, h5: 0, h6: 0 } }),
      makePage({ url: "https://example.com/skip", headingLevels: [1, 2, 4] }),
      makePage({ url: "https://example.com/long", wordCount: 900, headingCounts: { h1: 1, h2: 0, h3: 0, h4: 0, h5: 0, h6: 0 }, headingLevels: [1] }),
    ];
    const ctx = makeContext(pages);
    expect(findings("onpage.h1-missing", ctx)).toHaveLength(1);
    expect(findings("onpage.h1-multiple", ctx)).toHaveLength(1);
    expect(findings("onpage.heading-skipped", ctx)).toHaveLength(1);
    expect(findings("onpage.no-subheadings", ctx)).toHaveLength(1);
  });

  it("flags thin content but excuses login/checkout-style pages", () => {
    const ctx = makeContext([makePage({ url: "https://example.com/blog/post", wordCount: 80 }), makePage({ url: "https://example.com/login", wordCount: 11 })]);
    expect(findings("onpage.thin-content", ctx).map((f) => f.pageUrl)).toEqual(["https://example.com/blog/post"]);
  });

  it("uses the per-page focus keyword", () => {
    const page = makePage({ url: "https://example.com/plumber", title: "Great services", h1: ["Welcome"], bodyText: "We fix things. ".repeat(80) });
    const ctx = makeContext([page], { focusKeywords: new Map([[page.url, "emergency plumber"]]) });
    expect(findings("onpage.focus-keyword", ctx)[0].message).toMatch(/isn't in the title, the H1, the first 100 words/);
    const stuffed = makePage({ url: "https://example.com/s", wordCount: 300, bodyText: "emergency plumber ".repeat(100) });
    expect(findings("onpage.keyword-stuffing", makeContext([stuffed], { focusKeywords: new Map([[stuffed.url, "emergency plumber"]]) }))).toHaveLength(1);
    expect(findings("onpage.focus-keyword", makeContext([page]))).toEqual([]); // no focus keyword set → no opinion
  });

  it("finds exact duplicates by content hash and doesn't double-report near-duplicates", () => {
    const a = makePage({ url: "https://example.com/a", textHash: "same" });
    const b = makePage({ url: "https://example.com/b", textHash: "same" });
    const c = makePage({ url: "https://example.com/c", textHash: "other" });
    const ctx = makeContext([a, b, c], { nearDuplicates: [{ urlA: a.url, urlB: b.url, similarity: 0.99 }, { urlA: a.url, urlB: c.url, similarity: 0.96 }] });
    expect(findings("duplicate.exact", ctx)).toHaveLength(2);
    expect(findings("duplicate.near", ctx).map((f) => f.details?.other)).toEqual([c.url]);
  });

  it("flags stale content from Last-Modified", () => {
    const old = makePage({ url: "https://example.com/old", headers: { contentEncoding: "br", cacheControl: null, xRobotsTag: null, lastModified: "Mon, 01 Jan 2018 00:00:00 GMT" } });
    expect(findings("onpage.stale-content", makeContext([old]))).toHaveLength(1);
  });
});

describe("link and image rules", () => {
  it("checks anchors, rel and outbound volume", () => {
    const externals = Array.from({ length: 12 }, (_, i) => ({ href: `https://ext${i}.com/`, text: "Partner", rel: [], target: "_blank", internal: false }));
    const page = makePage({
      url: "https://example.com/links",
      links: [...externals, { href: "https://example.com/x", text: "click here", rel: ["nofollow"], target: null, internal: true }, { href: "https://example.com/y", text: "Read more", rel: [], target: null, internal: true }, { href: "https://example.com/z", text: "", rel: [], target: null, internal: true }],
    });
    const ctx = makeContext([page]);
    expect(findings("links.unsafe-blank", ctx)).toHaveLength(1);
    expect(findings("links.nofollow-internal", ctx)).toHaveLength(1);
    expect(findings("links.too-many-external", ctx)).toHaveLength(1);
    expect(findings("links.generic-anchor", ctx)).toHaveLength(1);
    expect(findings("links.empty-anchor", ctx)).toHaveLength(1);
  });

  it("reports broken outbound links with where they appear", () => {
    const page = makePage({ url: "https://example.com/a", links: [{ href: "https://dead.example.org/x", text: "Dead", rel: [], target: null, internal: false }] });
    const site = makeSite({ externalLinkStatuses: [{ url: "https://dead.example.org/x", status: 404, redirected: false }, { url: "https://fine.org/", status: 200, redirected: false }, { url: "https://linkedin.com/x", status: 999, redirected: false }] });
    const result = findings("links.broken-external", makeContext([page], { site }));
    expect(result).toHaveLength(1);
    expect(result[0].pageUrl).toBe("https://example.com/a");
  });

  it("checks images: alt, size, dimensions, format, lazy loading", () => {
    const page = makePage({
      url: "https://example.com/gallery",
      images: [
        { src: "https://example.com/IMG_1234.jpg", alt: null, width: null, height: null, loading: null, hasSrcset: false, sizeBytes: 900_000, contentType: "image/jpeg" },
        { src: "https://example.com/b.png", alt: "image", width: 100, height: 100, loading: null, hasSrcset: false, sizeBytes: 80_000, contentType: "image/png" },
        { src: "https://example.com/c.png", alt: "x".repeat(140), width: 100, height: 100, loading: null, hasSrcset: false },
        { src: "https://example.com/d.png", alt: "Fine", width: 100, height: 100, loading: null, hasSrcset: false },
        { src: "https://example.com/e.png", alt: "", width: 100, height: 100, loading: null, hasSrcset: false },
      ],
    });
    const ctx = makeContext([page]);
    expect(findings("images.alt-missing", ctx)[0].message).toMatch(/1 image has no alt/);
    expect(findings("images.alt-generic", ctx)).toHaveLength(1);
    expect(findings("images.alt-long", ctx)).toHaveLength(1);
    expect(findings("images.oversized", ctx)[0].message).toMatch(/879KB/);
    expect(findings("images.no-dimensions", ctx)).toHaveLength(1);
    expect(findings("images.legacy-format", ctx)[0].message).toMatch(/^2 images over 60KB still use JPEG\/PNG/);
    expect(findings("images.not-lazy", ctx)).toHaveLength(1);
    expect(findings("images.generic-filename", ctx)).toHaveLength(1);
  });
});

describe("technical, security and structured-data rules", () => {
  it("covers HTTPS, certificate and headers", () => {
    const site = makeSite({
      usesHttps: true, httpRedirectsToHttps: false,
      tls: { checked: true, valid: false, error: "CERT_HAS_EXPIRED", daysUntilExpiry: -3, issuer: null, validTo: null },
      homepageHeaders: { strictTransportSecurity: null, contentSecurityPolicy: null, xFrameOptions: null, xContentTypeOptions: null, referrerPolicy: null },
    });
    const ctx = makeContext([home()], { site });
    for (const id of ["security.http-no-redirect", "security.tls-invalid", "security.hsts-missing", "security.csp-missing", "security.frame-protection-missing", "security.nosniff-missing", "security.referrer-policy-missing"]) {
      expect(findings(id, ctx), id).toHaveLength(1);
    }
    expect(findings("security.no-https", makeContext([home()], { site: makeSite({ usesHttps: false }) }))).toHaveLength(1);
    expect(findings("security.tls-expiring", makeContext([home()], { site: makeSite({ tls: { ...makeSite().tls, daysUntilExpiry: 9 } }) }))[0].message).toMatch(/9 days/);
    expect(findings("security.tls-expiring", makeContext([home()]))).toEqual([]);
  });

  it("accepts frame-ancestors as clickjacking protection", () => {
    const site = makeSite({ homepageHeaders: { ...makeSite().homepageHeaders, xFrameOptions: null, contentSecurityPolicy: "frame-ancestors 'self'" } });
    expect(findings("security.frame-protection-missing", makeContext([home()], { site }))).toEqual([]);
  });

  it("flags mixed content, slow responses, missing compression and blocking scripts", () => {
    const page = makePage({ url: "https://example.com/p", mixedContent: ["http://x.com/a.png"], ttfbMs: 2400, htmlBytes: 50_000, headers: { contentEncoding: null, cacheControl: null, xRobotsTag: null, lastModified: null }, scripts: { total: 6, external: 2, renderBlocking: 4 } });
    const ctx = makeContext([page]);
    expect(findings("security.mixed-content", ctx)).toHaveLength(1);
    expect(findings("speed.slow-response", ctx)[0].message).toMatch(/very slow/);
    expect(findings("speed.no-compression", ctx)).toHaveLength(1);
    expect(findings("speed.render-blocking-scripts", ctx)).toHaveLength(1);
  });

  it("turns Lighthouse results into findings and lets a very slow LCP raise severity", () => {
    const lighthouse = { performanceScore: 32, seoScore: 90, accessibilityScore: 90, coreWebVitals: { lcpMs: 5200, clsScore: 0.4, tbtMs: 900, speedIndexMs: 6000 }, mobileFriendliness: { viewportPassed: true, tapTargetsPassed: false, fontSizePassed: false } };
    const ctx = makeContext([home()], { lighthouse });
    expect(findings("speed.lcp", ctx)[0].details?.severity).toBe("HIGH");
    for (const id of ["speed.cls", "speed.blocking-time", "speed.low-score", "mobile.tap-targets", "mobile.font-size"]) expect(findings(id, ctx), id).toHaveLength(1);
    const issues = runRules(ctx);
    expect(issues.find((i) => i.ruleId === "speed.lcp")!.severity).toBe("HIGH");
    expect(findings("speed.lcp", makeContext([home()]))).toEqual([]); // no Lighthouse data → no opinion
  });

  it("checks the viewport", () => {
    const ctx = makeContext([makePage({ url: "https://example.com/a", viewport: null }), makePage({ url: "https://example.com/b", viewport: "width=1024" })]);
    expect(findings("mobile.viewport-missing", ctx)).toHaveLength(2);
  });

  it("checks structured data and social tags", () => {
    const bare = makePage({ url: "https://example.com/", jsonLd: [], og: {}, twitter: {} });
    expect(findings("schema.none", makeContext([bare]))).toHaveLength(1);
    expect(findings("social.open-graph-missing", makeContext([bare]))[0].details?.missing).toEqual(["title", "description", "image"]);
    expect(findings("social.twitter-card-missing", makeContext([bare]))).toHaveLength(1);
    const broken = makePage({ url: "https://example.com/b", jsonLd: [{ types: [], valid: false, error: "Unexpected token" }] });
    expect(findings("schema.invalid-json", makeContext([broken]))).toHaveLength(1);
    const noOrg = makePage({ url: "https://example.com/", jsonLd: [{ types: ["Article"], valid: true }] });
    expect(findings("schema.homepage-organization", makeContext([noOrg]))).toHaveLength(1);
  });

  it("validates hreflang, including reciprocity", () => {
    const a = makePage({ url: "https://example.com/en", hreflang: [{ lang: "en", href: "https://example.com/en" }, { lang: "ur", href: "https://example.com/ur" }, { lang: "english", href: "https://example.com/x" }] });
    const b = makePage({ url: "https://example.com/ur", hreflang: [{ lang: "ur", href: "https://example.com/ur" }] });
    const c = makePage({ url: "https://example.com/de", hreflang: [{ lang: "en", href: "https://example.com/en" }] });
    const ctx = makeContext([a, b, c]);
    expect(findings("intl.hreflang-invalid", ctx)).toHaveLength(1);
    expect(findings("intl.hreflang-no-self", ctx).map((f) => f.pageUrl)).toEqual(["https://example.com/de"]);
    expect(findings("intl.hreflang-no-return", ctx).map((f) => f.pageUrl)).toContain("https://example.com/en");
  });
});
