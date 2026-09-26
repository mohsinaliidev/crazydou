import { describe, expect, it } from "vitest";
import { extractPage } from "./page-extract";
import { titlePixelWidth } from "./serp";

const page = (html: string, over: Partial<Parameters<typeof extractPage>[0]> = {}) =>
  extractPage({
    requestedUrl: "https://www.example.com/a", finalUrl: "https://www.example.com/a", status: 200, redirects: [],
    headers: new Headers({ "content-type": "text/html; charset=utf-8" }), html, bytes: html.length, truncated: false, ttfbMs: 50, fetchError: null, ...over,
  });

describe("extractPage", () => {
  const html = `<!doctype html><html lang="en"><head>
    <meta charset="utf-8"><title>  Best   Plumber in Lahore </title>
    <meta name="description" content="Fast, reliable plumbing.">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="index, follow">
    <link rel="canonical" href="/a?utm=1#x"><link rel="icon" href="/f.ico">
    <link rel="alternate" hreflang="ur" href="/ur/a"><link rel="alternate" hreflang="x-default" href="/a">
    <meta property="og:title" content="OG T"><meta property="og:image" content="/i.png"><meta name="twitter:card" content="summary">
    <script src="/blocking.js"></script><script src="https://cdn.other.com/x.js" async></script><script src="/m.js" type="module"></script>
    <script type="application/ld+json">{"@context":"https://schema.org","@graph":[{"@type":"Organization"},{"@type":["LocalBusiness","Plumber"]}]}</script>
    <script type="application/ld+json">{ broken json </script>
    </head><body>
    <nav><a href="/nav-link">Nav</a></nav>
    <main><h1>Emergency Plumber</h1><h2>Services</h2><h4>Skipped</h4><h2>Pricing</h2>
      <p>Lorem ipsum dolor sit amet ${"word ".repeat(60)}</p>
      <img src="/hero.jpg" alt="A plumber" width="600" height="400" loading="lazy" srcset="/h2.jpg 2x">
      <img src="/no-alt.png"><img src="data:image/gif;base64,AAA=">
      <img src="http://insecure.example.com/x.png" alt="">
      <a href="/contact" rel="nofollow">Contact</a>
      <a href="https://other.com/page" target="_blank" rel="noopener sponsored">Partner</a>
      <a href="https://example.com/about#team">About (non-www)</a>
      <a href="#top">skip</a><a href="mailto:a@b.com">mail</a><a href="javascript:void(0)">js</a>
    </main><footer>Footer text that is not content</footer></body></html>`;
  const s = page(html);

  it("reads the head", () => {
    expect(s.title).toBe("Best Plumber in Lahore");
    expect(s.metaDescription).toBe("Fast, reliable plumbing.");
    expect(s.lang).toBe("en");
    expect(s.charset).toBe("utf-8");
    expect(s.viewport).toContain("width=device-width");
    expect(s.canonical).toBe("https://www.example.com/a?utm=1"); // resolved, fragment dropped
    expect(s.hasFavicon).toBe(true);
    expect(s.indexable).toBe(true);
    expect(s.hreflang.map((h) => h.lang)).toEqual(["ur", "x-default"]);
  });

  it("records headings in order", () => {
    expect(s.h1).toEqual(["Emergency Plumber"]);
    expect(s.h2).toEqual(["Services", "Pricing"]);
    expect(s.headingLevels).toEqual([1, 2, 4, 2]);
    expect(s.headingCounts).toMatchObject({ h1: 1, h2: 2, h3: 0, h4: 1 });
  });

  it("counts words from the main content, not the chrome", () => {
    expect(s.wordCount).toBeGreaterThan(60);
    expect(s.bodyText).not.toContain("Footer text");
    expect(s.bodyText).not.toContain("Nav");
    expect(s.textHash).toMatch(/^[0-9a-f]{40}$/);
  });

  it("extracts images with dimensions and skips data URIs", () => {
    expect(s.images).toHaveLength(3);
    expect(s.images[0]).toMatchObject({ src: "https://www.example.com/hero.jpg", alt: "A plumber", width: 600, height: 400, loading: "lazy", hasSrcset: true });
    expect(s.images[1]).toMatchObject({ alt: null, width: null, height: null });
    expect(s.images[2].alt).toBe(""); // empty alt = decorative, distinct from missing
  });

  it("classifies links and keeps rel/target", () => {
    const byHref = Object.fromEntries(s.links.map((l) => [l.href, l]));
    expect(byHref["https://www.example.com/contact"]).toMatchObject({ internal: true, rel: ["nofollow"] });
    expect(byHref["https://other.com/page"]).toMatchObject({ internal: false, target: "_blank", rel: ["noopener", "sponsored"] });
    expect(byHref["https://example.com/about"].internal).toBe(true); // www and apex are the same site
    expect(s.links.find((l) => l.href.includes("mailto") || l.href.includes("#top"))).toBeUndefined();
  });

  it("reads social tags and JSON-LD, tolerating broken JSON-LD", () => {
    expect(s.og).toMatchObject({ title: "OG T", image: "/i.png" });
    expect(s.twitter.card).toBe("summary");
    expect(s.jsonLd).toEqual([{ types: ["Organization", "LocalBusiness", "Plumber"], valid: true }, expect.objectContaining({ valid: false, types: [] })]);
  });

  it("finds mixed content and render-blocking scripts", () => {
    expect(s.mixedContent).toEqual(["http://insecure.example.com/x.png"]);
    expect(s.scripts).toEqual({ total: 3, external: 1, renderBlocking: 1 });
  });

  it("honours noindex in meta and header", () => {
    expect(page(`<html><head><meta name="robots" content="NOINDEX,nofollow"></head><body>x</body></html>`).indexable).toBe(false);
    expect(page(`<html><body>x</body></html>`, { headers: new Headers({ "content-type": "text/html", "x-robots-tag": "noindex" }) }).indexable).toBe(false);
  });

  it("returns a bare record for failed or non-HTML fetches", () => {
    const failed = page("", { html: null, status: null, headers: null, fetchError: "The request timed out" });
    expect(failed.fetchError).toBe("The request timed out");
    expect(failed.title).toBeNull();
    const pdf = page("%PDF", { headers: new Headers({ "content-type": "application/pdf" }) });
    expect(pdf.wordCount).toBe(0);
  });

  it("only flags mixed content on https pages", () => {
    const http = page(`<html><body><img src="http://x.com/a.png"></body></html>`, { finalUrl: "http://www.example.com/a" });
    expect(http.mixedContent).toEqual([]);
  });
});

describe("titlePixelWidth", () => {
  it("estimates SERP width so wide letters cost more than narrow ones", () => {
    expect(titlePixelWidth("WWWWWWWWWW")).toBeGreaterThan(titlePixelWidth("iiiiiiiiii") * 3);
    expect(titlePixelWidth("Best Plumber in Lahore | Example Plumbing Services")).toBeLessThan(580);
    expect(titlePixelWidth("A very long title that keeps going and going well past the point where Google would cut it off")).toBeGreaterThan(580);
  });
});
