import { checkTrailingSlashConsistency, checkUrlStructure } from "../technical";
import { crawlKey } from "../crawler";
import { short, type Finding, type Rule } from "./types";

const isHomepage = (url: string) => {
  try {
    return new URL(url).pathname === "/" && !new URL(url).search;
  } catch {
    return false;
  }
};

/** Which crawled pages link to a given URL — "who do I need to fix?" is half of any broken-link finding. */
export function linkedFrom(pages: { finalUrl: string; links: { href: string }[] }[], target: string, limit = 5): string[] {
  const key = crawlKey(target);
  const sources: string[] = [];
  for (const page of pages) {
    if (page.links.some((l) => { try { return crawlKey(l.href) === key; } catch { return false; } })) sources.push(page.finalUrl);
    if (sources.length >= limit) break;
  }
  return sources;
}

export const crawlRules: Rule[] = [
  {
    id: "crawl.server-error",
    category: "CRAWL", severity: "CRITICAL", effort: "MEDIUM",
    title: "Pages that fail to load",
    why: "Pages that return a server error or don't respond can't be indexed, and visitors who reach them see a broken site.",
    fix: "Check the server logs for these URLs, fix the error, and confirm the pages load. If a page is gone on purpose, return 404/410 and remove links to it.",
    run: ({ pages }) =>
      pages
        .filter((p) => (p.status !== null && p.status >= 500) || (p.status === null && p.fetchError && !/loop|redirect/i.test(p.fetchError)))
        .map((p) => ({ pageUrl: p.url, message: p.status ? `Returned HTTP ${p.status}.` : `Didn't respond: ${p.fetchError}.` })),
  },
  {
    id: "crawl.redirect-loop",
    category: "CRAWL", severity: "HIGH", effort: "LOW",
    title: "Redirect loops",
    why: "A redirect that leads back to itself never resolves: neither browsers nor crawlers can reach the page.",
    fix: "Trace the redirect rules for this URL (server config, CMS, CDN) and remove the rule that sends it back.",
    run: ({ pages }) => pages.filter((p) => p.fetchError && /loop|redirects/i.test(p.fetchError)).map((p) => ({ pageUrl: p.url, message: p.fetchError! })),
  },
  {
    id: "crawl.redirect-chain",
    category: "CRAWL", severity: "MEDIUM", effort: "LOW",
    title: "Redirect chains",
    why: "Every extra hop slows the page and leaks a little link value. Search engines may stop following long chains.",
    fix: "Point the first URL straight at the final destination, and update internal links to use the final URL.",
    run: ({ pages }) =>
      pages
        .filter((p) => p.redirects.length >= 2)
        .map((p) => ({
          pageUrl: p.url,
          message: `${p.redirects.length} redirects before the page loads: ${[p.url, ...p.redirects.map((r) => r.to)].map(short).join(" → ")}`,
          details: { chain: p.redirects },
        })),
  },
  {
    id: "crawl.temporary-redirect",
    category: "CRAWL", severity: "LOW", effort: "LOW",
    title: "Temporary redirects on internal pages",
    why: "A 302/307 tells search engines the move is temporary, so they keep the old URL indexed and don't pass full link value to the new one.",
    fix: "If the move is permanent, change the redirect to a 301 (or 308).",
    run: ({ pages }) =>
      pages
        .filter((p) => p.redirects.length === 1 && [302, 307].includes(p.redirects[0].status))
        .map((p) => ({ pageUrl: p.url, message: `Redirects with a temporary ${p.redirects[0].status} to ${short(p.redirects[0].to)}.` })),
  },
  {
    id: "crawl.homepage-noindex",
    category: "CRAWL", severity: "CRITICAL", effort: "LOW",
    title: "Homepage is blocked from search engines",
    why: "A noindex on the homepage tells search engines to drop it from results — usually a leftover from a staging setup.",
    fix: "Remove the noindex from the meta robots tag and the X-Robots-Tag header on the homepage.",
    run: ({ homepage }) => (homepage && homepage.status === 200 && !homepage.indexable ? [{ pageUrl: homepage.url, message: "The homepage is marked noindex." }] : []),
  },
  {
    id: "crawl.noindex-page",
    category: "CRAWL", severity: "LOW", effort: "LOW",
    title: "Pages marked noindex",
    why: "These pages won't appear in search results. That's right for login or thank-you pages, and a costly mistake for pages that should rank.",
    fix: "Confirm each is intentional. Remove the noindex from any page that should be found in search.",
    run: ({ pages }) => pages.filter((p) => p.status === 200 && !p.indexable && !isHomepage(p.url)).map((p) => ({ pageUrl: p.url, message: "Marked noindex, so it won't be indexed." })),
  },
  {
    id: "crawl.robots-blocks-all",
    category: "CRAWL", severity: "CRITICAL", effort: "LOW",
    title: "robots.txt blocks the whole site",
    why: "`Disallow: /` asks every search engine to stay away from the entire site.",
    fix: "Edit robots.txt so it only disallows private areas (for example /admin/), not `/`.",
    run: ({ site }) => (site.robots.blocksAllCrawlers ? [{ message: "robots.txt disallows the whole site for search-engine crawlers." }] : []),
  },
  {
    id: "crawl.robots-blocks-important",
    category: "CRAWL", severity: "HIGH", effort: "LOW",
    title: "robots.txt blocks important sections",
    why: "Blocked sections can't be crawled, so their pages rarely rank.",
    fix: "Remove or narrow the Disallow rules that cover these paths.",
    run: ({ site }) => (site.robots.blockedImportantPaths.length ? [{ message: `robots.txt blocks: ${site.robots.blockedImportantPaths.join(", ")}.` }] : []),
  },
  {
    id: "crawl.robots-missing",
    category: "CRAWL", severity: "LOW", effort: "LOW",
    title: "No robots.txt file",
    why: "Without one, crawlers have no guidance and you can't point them to your sitemap.",
    fix: "Add a robots.txt at the site root with a `Sitemap:` line. We can generate one for you.",
    run: ({ site }) => (!site.robots.present ? [{ message: "No robots.txt was found at the site root." }] : []),
  },
  {
    id: "crawl.robots-invalid",
    category: "CRAWL", severity: "LOW", effort: "LOW",
    title: "robots.txt has invalid lines",
    why: "Lines crawlers can't parse are ignored, so rules you meant to apply may silently not work.",
    fix: "Fix or remove these lines. Each rule must be `Directive: value` under a `User-agent:` line.",
    run: ({ site }) => (site.robots.invalidLines.length ? [{ message: `Unrecognized lines: ${site.robots.invalidLines.slice(0, 3).map((l) => `“${l}”`).join(", ")}.` }] : []),
  },
  {
    id: "crawl.sitemap-missing",
    category: "CRAWL", severity: "MEDIUM", effort: "LOW",
    title: "No XML sitemap",
    why: "A sitemap tells search engines every page you want indexed and helps new pages get discovered faster.",
    fix: "Publish a sitemap at /sitemap.xml and reference it in robots.txt. We can generate one from the pages we crawled.",
    run: ({ site }) => (!site.sitemap.found ? [{ message: "No sitemap was found at /sitemap.xml, /sitemap_index.xml, or in robots.txt." }] : []),
  },
  {
    id: "crawl.sitemap-not-in-robots",
    category: "CRAWL", severity: "LOW", effort: "LOW",
    title: "Sitemap isn't referenced in robots.txt",
    why: "Referencing the sitemap in robots.txt is the standard way for every crawler to find it.",
    fix: "Add a line like `Sitemap: https://your-site.com/sitemap.xml` to robots.txt.",
    run: ({ site }) => (site.sitemap.found && !site.sitemap.declaredInRobots ? [{ message: `The sitemap at ${short(site.sitemap.url!)} isn't listed in robots.txt.` }] : []),
  },
  {
    id: "crawl.sitemap-invalid",
    category: "CRAWL", severity: "HIGH", effort: "LOW",
    title: "Sitemap has errors",
    why: "A malformed sitemap can be rejected by search engines, defeating its purpose.",
    fix: "Fix the errors listed, then re-submit the sitemap in Google Search Console.",
    run: ({ site }) => site.sitemap.problems.map((problem) => ({ message: problem })),
  },
  {
    id: "crawl.sitemap-bad-urls",
    category: "CRAWL", severity: "MEDIUM", effort: "LOW",
    title: "Sitemap lists URLs that shouldn't be there",
    why: "A sitemap should list only live, indexable, canonical pages. Errors, redirects and noindex pages waste crawl budget and erode trust in the file.",
    fix: "Remove these URLs from the sitemap, or fix the pages so they return 200 and are indexable.",
    run: ({ site }) => site.sitemap.badUrls.map((b) => ({ pageUrl: b.url, message: b.note })),
  },
  {
    id: "crawl.sitemap-missing-pages",
    category: "CRAWL", severity: "LOW", effort: "LOW",
    title: "Indexable pages missing from the sitemap",
    why: "Pages that aren't in the sitemap are found more slowly and may be treated as less important.",
    fix: "Add these pages to the sitemap (or generate it automatically from your CMS).",
    run: ({ site }) => (site.sitemap.missingFromSitemap.length ? [{ message: `${site.sitemap.missingFromSitemap.length} crawled page(s) aren't in the sitemap, e.g. ${short(site.sitemap.missingFromSitemap[0])}.`, details: { urls: site.sitemap.missingFromSitemap } }] : []),
  },
  {
    id: "crawl.orphan-page",
    category: "CRAWL", severity: "MEDIUM", effort: "LOW",
    title: "Orphan pages (no internal links)",
    why: "If no page links to it, visitors can't navigate there and search engines treat it as unimportant.",
    fix: "Link to each of these pages from at least two relevant pages (a menu, a category page, or related content).",
    run: ({ loaded, pages }) =>
      pages.length < 4
        ? []
        : loaded
            .filter((p) => !isHomepage(p.url) && p.inboundLinks === 0)
            .map((p) => ({ pageUrl: p.url, message: p.crawlDepth === -1 ? "Found only in the sitemap — no crawled page links to it." : "No other crawled page links to it." })),
  },
  {
    id: "crawl.deep-page",
    category: "CRAWL", severity: "LOW", effort: "MEDIUM",
    title: "Pages buried too deep",
    why: "Pages more than three clicks from the homepage get crawled less often and receive less link value.",
    fix: "Surface these pages closer to the top: link them from the homepage, main menu, or hub pages.",
    run: ({ loaded }) => loaded.filter((p) => p.crawlDepth > 3).map((p) => ({ pageUrl: p.url, message: `${p.crawlDepth} clicks from the homepage.` })),
  },
  {
    id: "crawl.canonical-missing",
    category: "CRAWL", severity: "LOW", effort: "LOW",
    title: "Pages without a canonical tag",
    why: "Without a canonical tag, duplicate URL variants (tracking parameters, trailing slashes) can split ranking signals.",
    fix: "Add `<link rel=\"canonical\" href=\"…\">` pointing at each page's preferred URL.",
    run: ({ indexable }) => indexable.filter((p) => !p.canonical).map((p) => ({ pageUrl: p.url, message: "No canonical link tag." })),
  },
  {
    id: "crawl.canonical-elsewhere",
    category: "CRAWL", severity: "MEDIUM", effort: "LOW",
    title: "Canonical points to a different page",
    why: "This page tells search engines that another URL is the \"real\" one, so this page itself won't rank.",
    fix: "If that's intended, fine. Otherwise change the canonical to the page's own URL.",
    run: ({ indexable }) =>
      indexable
        .filter((p) => { try { return p.canonical && crawlKey(p.canonical) !== crawlKey(p.finalUrl); } catch { return false; } })
        .map((p) => ({ pageUrl: p.url, message: `Canonical points to ${short(p.canonical!)}.` })),
  },
  {
    id: "crawl.canonical-broken",
    category: "CRAWL", severity: "HIGH", effort: "LOW",
    title: "Canonical points to a page that doesn't work",
    why: "A canonical that leads to an error or a noindex page can drop this page from the index entirely.",
    fix: "Point the canonical at a live, indexable page.",
    run: ({ pages, indexable }) => {
      const byKey = new Map(pages.map((p) => { try { return [crawlKey(p.finalUrl), p] as const; } catch { return [p.url, p] as const; } }));
      const findings: Finding[] = [];
      for (const page of indexable) {
        if (!page.canonical) continue;
        let target;
        try { target = byKey.get(crawlKey(page.canonical)); } catch { continue; }
        if (target && target !== page && (target.status !== 200 || !target.indexable)) {
          findings.push({ pageUrl: page.url, message: `Canonical ${short(page.canonical)} ${target.status !== 200 ? `returns ${target.status ?? "an error"}` : "is noindex"}.` });
        }
      }
      return findings;
    },
  },
  {
    id: "crawl.url-structure",
    category: "CRAWL", severity: "LOW", effort: "MEDIUM",
    title: "URLs that aren't search-friendly",
    why: "Clean lowercase, hyphenated URLs are easier to read, share and rank than ones with capitals, underscores or long query strings.",
    fix: "Use lowercase words separated by hyphens, and avoid query parameters for content pages (add redirects when you change URLs).",
    run: ({ loaded }) =>
      loaded.flatMap((p) => {
        const issue = checkUrlStructure(p.finalUrl);
        return issue ? [{ pageUrl: p.url, message: `URL ${issue.reasons.join(", ")}.` }] : [];
      }),
  },
  {
    id: "crawl.trailing-slash",
    category: "CRAWL", severity: "LOW", effort: "LOW",
    title: "Inconsistent trailing slashes",
    why: "If /page and /page/ both work, search engines may treat them as duplicates.",
    fix: "Pick one style and 301-redirect the other to it.",
    run: ({ loaded }) => {
      const report = checkTrailingSlashConsistency(loaded.map((p) => p.finalUrl));
      return report.consistent ? [] : [{ message: `${report.withSlash} URLs end in a slash and ${report.withoutSlash} don't.` }];
    },
  },
];
