import * as cheerio from "cheerio";

export interface SitemapEntry {
  url: string;
  lastmod?: string;
}

export interface ParsedSitemap {
  kind: "urlset" | "index" | "invalid";
  entries: SitemapEntry[];
  /** For a sitemap index: the child sitemap URLs. */
  children: string[];
  problems: string[];
}

const MAX_URLS_PER_SITEMAP = 50_000;

/** Parses one sitemap document (urlset or sitemapindex) without fetching anything. */
export function parseSitemap(xml: string): ParsedSitemap {
  const problems: string[] = [];
  const trimmed = xml.trim();
  if (!trimmed.startsWith("<")) {
    return { kind: "invalid", entries: [], children: [], problems: ["The sitemap isn't XML."] };
  }

  const $ = cheerio.load(trimmed, { xmlMode: true });

  if ($("sitemapindex").length > 0) {
    const children = $("sitemapindex > sitemap > loc")
      .map((_, el) => $(el).text().trim())
      .get()
      .filter(Boolean);
    return { kind: "index", entries: [], children, problems };
  }

  if ($("urlset").length === 0) {
    return { kind: "invalid", entries: [], children: [], problems: ["The sitemap has no <urlset> or <sitemapindex> root element."] };
  }

  const entries: SitemapEntry[] = [];
  $("urlset > url").each((_, el) => {
    const loc = $(el).children("loc").first().text().trim();
    if (!loc) {
      problems.push("A <url> entry has no <loc>.");
      return;
    }
    const lastmod = $(el).children("lastmod").first().text().trim() || undefined;
    entries.push({ url: loc, lastmod });
  });

  if (entries.length > MAX_URLS_PER_SITEMAP) problems.push(`More than ${MAX_URLS_PER_SITEMAP} URLs — split it into a sitemap index.`);
  if (entries.length === 0) problems.push("The sitemap lists no URLs.");
  const invalidDates = entries.filter((e) => e.lastmod && Number.isNaN(Date.parse(e.lastmod))).length;
  if (invalidDates > 0) problems.push(`${invalidDates} <lastmod> value(s) aren't valid dates.`);

  return { kind: "urlset", entries: entries.slice(0, MAX_URLS_PER_SITEMAP), children: [], problems };
}

/** Builds a valid sitemap.xml from crawled URLs — the fix we hand back when a site has none. */
export function buildSitemapXml(urls: { url: string; lastmod?: string | null }[]): string {
  const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const body = urls
    .map((u) => {
      const lastmod = u.lastmod && !Number.isNaN(Date.parse(u.lastmod)) ? `\n    <lastmod>${new Date(u.lastmod).toISOString().slice(0, 10)}</lastmod>` : "";
      return `  <url>\n    <loc>${escape(u.url)}</loc>${lastmod}\n  </url>`;
    })
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}
