import { linkedFrom } from "./crawl";
import { short, type Finding, type Rule } from "./types";

const GENERIC_ANCHORS = new Set(["click here", "here", "read more", "learn more", "more", "link", "this", "click", "continue", "details", "this link"]);

export const linkRules: Rule[] = [
  {
    id: "links.broken-internal",
    category: "LINKS", severity: "HIGH", effort: "LOW",
    title: "Broken internal links",
    why: "Links to pages that don't exist frustrate visitors and waste the link value you pass around your own site.",
    fix: "Update each link to the right page, or remove it. If a page moved, add a 301 redirect.",
    run: ({ pages }) => {
      const findings: Finding[] = [];
      for (const target of pages.filter((p) => p.status !== null && p.status >= 400 && p.status < 500)) {
        const sources = linkedFrom(pages.filter((p) => p !== target), target.url);
        findings.push({
          pageUrl: target.url,
          message: sources.length ? `Returns ${target.status}; linked from ${sources.length === 5 ? "5+" : sources.length} page${sources.length === 1 ? "" : "s"}, e.g. ${short(sources[0])}.` : `Returns ${target.status}.`,
          details: { status: target.status, linkedFrom: sources },
        });
      }
      return findings;
    },
  },
  {
    id: "links.broken-external",
    category: "LINKS", severity: "MEDIUM", effort: "LOW",
    title: "Broken outbound links",
    why: "Dead outbound links make a page look neglected and send visitors to an error.",
    fix: "Replace each link with a working source, or remove it.",
    run: ({ site, pages }) =>
      site.externalLinkStatuses
        // 404/410 and server errors are dead. 999/403/429 are sites refusing bots (LinkedIn answers 999), which says nothing about the link.
        .filter((l) => l.status === 404 || l.status === 410 || (l.status !== null && l.status >= 500 && l.status < 600))
        .map((l) => {
          const sources = linkedFrom(pages, l.url, 3);
          return { pageUrl: sources[0], message: `Links out to ${short(l.url)}, which returns ${l.status}.`, details: { url: l.url, status: l.status, linkedFrom: sources } };
        }),
  },
  {
    id: "links.unsafe-blank",
    category: "LINKS", severity: "LOW", effort: "LOW",
    title: "External links opening in a new tab without rel=noopener",
    why: "Without noopener, the page you link to can control the original tab through window.opener (reverse tabnabbing).",
    fix: "Add `rel=\"noopener noreferrer\"` to every link that uses `target=\"_blank\"`.",
    run: ({ loaded }) =>
      loaded.flatMap((p) => {
        const bad = p.links.filter((l) => !l.internal && l.target === "_blank" && !l.rel.includes("noopener") && !l.rel.includes("noreferrer"));
        return bad.length ? [{ pageUrl: p.url, message: `${bad.length} external link${bad.length === 1 ? "" : "s"} open in a new tab without rel=noopener, e.g. ${short(bad[0].href)}.` }] : [];
      }),
  },
  {
    id: "links.nofollow-internal",
    category: "LINKS", severity: "LOW", effort: "LOW",
    title: "Internal links marked nofollow",
    why: "nofollow on your own links stops link value from flowing to your own pages.",
    fix: "Remove rel=\"nofollow\" from internal links unless you have a specific reason (login, cart, filters).",
    run: ({ loaded }) =>
      loaded.flatMap((p) => {
        const bad = p.links.filter((l) => l.internal && l.rel.includes("nofollow"));
        return bad.length ? [{ pageUrl: p.url, message: `${bad.length} internal link${bad.length === 1 ? " is" : "s are"} nofollow, e.g. ${short(bad[0].href)}.` }] : [];
      }),
  },
  {
    id: "links.too-many-external",
    category: "LINKS", severity: "LOW", effort: "MEDIUM",
    title: "Pages with many outbound links",
    why: "A page that links out heavily can look like a link directory and spreads its authority thin.",
    fix: "Keep outbound links to genuinely useful, authoritative sources; remove or nofollow the rest.",
    run: ({ loaded }) => loaded.filter((p) => new Set(p.links.filter((l) => !l.internal).map((l) => l.href)).size > 10).map((p) => ({ pageUrl: p.url, message: `${new Set(p.links.filter((l) => !l.internal).map((l) => l.href)).size} distinct external links.` })),
  },
  {
    id: "links.low-inbound",
    category: "LINKS", severity: "LOW", effort: "LOW",
    title: "Pages with very few internal links",
    why: "Internal links show search engines which pages matter. A page with a single link pointing at it looks unimportant.",
    fix: "Add contextual links to these pages from related content, aiming for at least three.",
    run: ({ loaded, pages }) =>
      pages.length < 8 ? [] : loaded.filter((p) => p.inboundLinks === 1 && new URL(p.finalUrl).pathname !== "/").map((p) => ({ pageUrl: p.url, message: "Only one crawled page links to it." })),
  },
  {
    id: "links.generic-anchor",
    category: "LINKS", severity: "LOW", effort: "LOW",
    title: "Vague link text (“click here”, “read more”)",
    why: "Anchor text tells search engines what the destination is about. “Click here” says nothing.",
    fix: "Use descriptive anchor text, such as “our emergency plumbing services”.",
    run: ({ loaded }) =>
      loaded.flatMap((p) => {
        const bad = p.links.filter((l) => GENERIC_ANCHORS.has(l.text.toLowerCase().replace(/[.…»›→>]+$/g, "").trim()));
        return bad.length >= 2 ? [{ pageUrl: p.url, message: `${bad.length} links use vague text like “${bad[0].text}”.` }] : [];
      }),
  },
  {
    id: "links.empty-anchor",
    category: "LINKS", severity: "LOW", effort: "LOW",
    title: "Links with no text",
    why: "A link with no text (or an image with no alt) gives search engines and screen readers nothing to go on.",
    fix: "Add visible link text, or alt text to the image inside the link.",
    run: ({ loaded }) =>
      loaded.flatMap((p) => {
        const bad = p.links.filter((l) => !l.text.trim());
        return bad.length ? [{ pageUrl: p.url, message: `${bad.length} link${bad.length === 1 ? " has" : "s have"} no text, e.g. to ${short(bad[0].href)}.` }] : [];
      }),
  },
];

