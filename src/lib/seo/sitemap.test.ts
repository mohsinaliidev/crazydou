import { describe, expect, it } from "vitest";
import { buildSitemapXml, parseSitemap } from "./sitemap";

describe("parseSitemap", () => {
  it("reads a urlset with lastmod", () => {
    const parsed = parseSitemap(`<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://x.com/</loc><lastmod>2026-01-02</lastmod></url><url><loc> https://x.com/a </loc></url></urlset>`);
    expect(parsed.kind).toBe("urlset");
    expect(parsed.entries).toEqual([{ url: "https://x.com/", lastmod: "2026-01-02" }, { url: "https://x.com/a", lastmod: undefined }]);
    expect(parsed.problems).toEqual([]);
  });

  it("reads a sitemap index", () => {
    const parsed = parseSitemap(`<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><sitemap><loc>https://x.com/a.xml</loc></sitemap><sitemap><loc>https://x.com/b.xml</loc></sitemap></sitemapindex>`);
    expect(parsed.kind).toBe("index");
    expect(parsed.children).toEqual(["https://x.com/a.xml", "https://x.com/b.xml"]);
  });

  it("reports problems instead of throwing", () => {
    expect(parseSitemap("<html><body>404</body></html>").kind).toBe("invalid");
    expect(parseSitemap("not xml at all").problems[0]).toMatch(/isn't XML/);
    const bad = parseSitemap(`<urlset><url><loc>https://x.com/</loc><lastmod>yesterday</lastmod></url><url></url></urlset>`);
    expect(bad.problems.join(" ")).toMatch(/no <loc>/);
    expect(bad.problems.join(" ")).toMatch(/valid dates/);
    expect(parseSitemap(`<urlset></urlset>`).problems[0]).toMatch(/no URLs/);
  });
});

describe("buildSitemapXml", () => {
  it("emits valid, escaped XML that parses back", () => {
    const xml = buildSitemapXml([{ url: "https://x.com/?a=1&b=2", lastmod: "2026-03-04T10:00:00Z" }, { url: "https://x.com/about" }]);
    expect(xml).toContain("&amp;");
    expect(xml).toContain("<lastmod>2026-03-04</lastmod>");
    const round = parseSitemap(xml);
    expect(round.entries.map((e) => e.url)).toEqual(["https://x.com/?a=1&b=2", "https://x.com/about"]);
  });
});
