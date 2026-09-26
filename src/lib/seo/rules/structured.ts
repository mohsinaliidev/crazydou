import { short, type Rule } from "./types";

const HREFLANG_CODE = /^(x-default|[a-z]{2,3}(-[a-z0-9]{2,8})*)$/i;
const ORG_TYPES = ["Organization", "LocalBusiness", "WebSite", "Corporation", "Store", "ProfessionalService"];

export const structuredRules: Rule[] = [
  {
    id: "schema.none",
    category: "SCHEMA", severity: "MEDIUM", effort: "MEDIUM",
    title: "No structured data on the site",
    why: "Schema.org markup helps search engines understand your business and can unlock rich results (stars, FAQs, breadcrumbs).",
    fix: "Add JSON-LD — at minimum Organization (or LocalBusiness) on the homepage. We can generate it for you.",
    run: ({ loaded }) => (loaded.length > 0 && loaded.every((p) => p.jsonLd.length === 0) ? [{ message: "None of the crawled pages have JSON-LD structured data." }] : []),
  },
  {
    id: "schema.invalid-json",
    category: "SCHEMA", severity: "HIGH", effort: "LOW",
    title: "Structured data with syntax errors",
    why: "Broken JSON-LD is ignored entirely, so you get none of the benefit.",
    fix: "Fix the JSON syntax (a stray comma or unquoted key is usual) and validate it with Google's Rich Results Test.",
    run: ({ loaded }) => loaded.flatMap((p) => { const bad = p.jsonLd.filter((b) => !b.valid); return bad.length ? [{ pageUrl: p.url, message: `${bad.length} JSON-LD block${bad.length === 1 ? " doesn't" : "s don't"} parse: ${bad[0].error}.` }] : []; }),
  },
  {
    id: "schema.homepage-organization",
    category: "SCHEMA", severity: "LOW", effort: "LOW",
    title: "Homepage has no Organization/WebSite markup",
    why: "Organization markup tells Google your official name, logo and profiles, which feeds knowledge panels.",
    fix: "Add Organization (or LocalBusiness) JSON-LD to the homepage.",
    run: ({ homepage, loaded }) => {
      if (!homepage || homepage.status !== 200) return [];
      // If the site has markup somewhere else the "none" rule speaks; only flag when there *is* markup elsewhere but not the basics here.
      const hasAny = loaded.some((p) => p.jsonLd.length > 0);
      const hasOrg = homepage.jsonLd.some((b) => b.types.some((t) => ORG_TYPES.includes(t)));
      return hasAny && !hasOrg ? [{ pageUrl: homepage.url, message: "The homepage has structured data, but no Organization, LocalBusiness or WebSite type." }] : [];
    },
  },
  {
    id: "social.open-graph-missing",
    category: "SCHEMA", severity: "LOW", effort: "LOW",
    title: "Missing Open Graph tags",
    why: "Open Graph tags control the title, description and image shown when a page is shared on Facebook, LinkedIn, WhatsApp and Slack.",
    fix: "Add og:title, og:description and og:image (1200×630px works well) to each page. We can generate the tags.",
    run: ({ indexable }) =>
      indexable.flatMap((p) => {
        const missing = ["title", "description", "image"].filter((k) => !p.og[k]);
        return missing.length ? [{ pageUrl: p.url, message: `Missing og:${missing.join(", og:")}.`, details: { missing } }] : [];
      }),
  },
  {
    id: "social.twitter-card-missing",
    category: "SCHEMA", severity: "LOW", effort: "LOW",
    title: "No Twitter/X card tags",
    why: "Without twitter:card, links shared on X show as plain text instead of a rich preview.",
    fix: "Add `<meta name=\"twitter:card\" content=\"summary_large_image\">` (it falls back to your Open Graph tags).",
    run: ({ loaded }) => (loaded.length > 0 && loaded.every((p) => !p.twitter.card) ? [{ message: "None of the crawled pages declare a twitter:card." }] : []),
  },
  {
    id: "intl.hreflang-invalid",
    category: "ON_PAGE", severity: "MEDIUM", effort: "LOW",
    title: "Invalid hreflang values",
    why: "Search engines ignore hreflang annotations with invalid language codes, so visitors may get the wrong language.",
    fix: "Use valid codes like `en`, `en-GB`, `ur-PK`, or `x-default`.",
    run: ({ loaded }) => loaded.flatMap((p) => { const bad = p.hreflang.filter((h) => !HREFLANG_CODE.test(h.lang)); return bad.length ? [{ pageUrl: p.url, message: `Invalid hreflang value${bad.length === 1 ? "" : "s"}: ${bad.map((h) => `“${h.lang}”`).join(", ")}.` }] : []; }),
  },
  {
    id: "intl.hreflang-no-self",
    category: "ON_PAGE", severity: "MEDIUM", effort: "LOW",
    title: "hreflang set doesn't include the page itself",
    why: "Each page in a language group must list itself as well as its alternates, otherwise the annotations are ignored.",
    fix: "Add a self-referencing hreflang link on every page in the group.",
    run: ({ loaded }) => loaded.filter((p) => p.hreflang.length > 0 && !p.hreflang.some((h) => h.href === p.finalUrl || h.href === p.canonical)).map((p) => ({ pageUrl: p.url, message: `Lists alternates (${p.hreflang.map((h) => h.lang).join(", ")}) but not itself.` })),
  },
  {
    id: "intl.hreflang-no-return",
    category: "ON_PAGE", severity: "MEDIUM", effort: "LOW",
    title: "hreflang alternates that don't link back",
    why: "hreflang must be reciprocal: if page A names page B as an alternate, B must name A. Otherwise both are ignored.",
    fix: "Add the matching hreflang link on the alternate page.",
    run: ({ loaded }) => {
      const byUrl = new Map(loaded.map((p) => [p.finalUrl, p]));
      return loaded.flatMap((p) =>
        p.hreflang.flatMap((h) => {
          const other = byUrl.get(h.href);
          if (!other || other === p) return [];
          return other.hreflang.some((back) => back.href === p.finalUrl) ? [] : [{ pageUrl: p.url, message: `Names ${short(h.href)} as its ${h.lang} version, but that page doesn't link back.` }];
        })
      );
    },
  },
];
