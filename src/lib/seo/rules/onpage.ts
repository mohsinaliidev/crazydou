import { computeKeywordDensity, fleschReadingEase } from "../onpage";
import { DESCRIPTION_MAX_CHARS, DESCRIPTION_MIN_CHARS, TITLE_MAX_CHARS, TITLE_MAX_PX, TITLE_MIN_CHARS, titlePixelWidth } from "../serp";
import type { PageSignals } from "../types";
import { short, type Finding, type Rule } from "./types";

/** Groups pages that share the same value; only groups of 2+ are problems. */
function duplicatesBy(pages: PageSignals[], value: (p: PageSignals) => string | null): Map<string, PageSignals[]> {
  const groups = new Map<string, PageSignals[]>();
  for (const page of pages) {
    const v = value(page)?.trim().toLowerCase();
    if (!v) continue;
    (groups.get(v) ?? groups.set(v, []).get(v)!).push(page);
  }
  for (const [key, list] of groups) if (list.length < 2) groups.delete(key);
  return groups;
}

function duplicateFindings(groups: Map<string, PageSignals[]>, label: string): Finding[] {
  return [...groups.values()].flatMap((list) =>
    list.map((page) => ({
      pageUrl: page.url,
      message: `${label} is shared with ${list.length - 1} other page${list.length === 2 ? "" : "s"}: “${(page.title ?? page.metaDescription ?? page.h1[0] ?? "").slice(0, 70)}”.`,
      details: { sharedWith: list.filter((p) => p !== page).map((p) => p.url).slice(0, 5) },
    }))
  );
}

// Pages where thin text is expected — a login form isn't "thin content".
const UTILITY_PATH = /\/(login|signin|sign-in|register|signup|sign-up|cart|checkout|account|thank-?you|contact|search|404)(\/|$|\?)/i;
const isUtility = (p: PageSignals) => UTILITY_PATH.test(new URL(p.finalUrl).pathname);

const STALE_MS = 365 * 24 * 60 * 60 * 1000;

export const onPageRules: Rule[] = [
  {
    id: "onpage.title-missing",
    category: "ON_PAGE", severity: "HIGH", effort: "LOW",
    title: "Pages without a title tag",
    why: "The title is the clickable headline in search results and the strongest on-page signal. Without one, Google invents its own.",
    fix: "Write a unique title of about 30–60 characters that leads with the page's main keyword.",
    run: ({ indexable }) => indexable.filter((p) => !p.title).map((p) => ({ pageUrl: p.url, message: "No <title> tag." })),
  },
  {
    id: "onpage.title-duplicate",
    category: "ON_PAGE", severity: "HIGH", effort: "LOW",
    title: "Duplicate title tags",
    why: "When pages share a title, search engines can't tell them apart and may pick the wrong one to show.",
    fix: "Give every page its own title that describes what's specific to that page.",
    run: ({ indexable }) => duplicateFindings(duplicatesBy(indexable, (p) => p.title), "Title"),
  },
  {
    id: "onpage.title-length",
    category: "ON_PAGE", severity: "LOW", effort: "LOW",
    title: "Titles too short or too long",
    why: "Google cuts titles that run past about 580 pixels with “…”. Very short titles waste the space to say what the page offers.",
    fix: "Aim for 30–60 characters (under ~580px), with the main keyword near the start.",
    run: ({ indexable }) =>
      indexable.flatMap((p) => {
        if (!p.title) return [];
        const px = titlePixelWidth(p.title);
        if (p.title.length < TITLE_MIN_CHARS) return [{ pageUrl: p.url, message: `Title is only ${p.title.length} characters: “${p.title}”.` }];
        if (px > TITLE_MAX_PX || p.title.length > TITLE_MAX_CHARS + 5) return [{ pageUrl: p.url, message: `Title is ${p.title.length} characters (~${px}px) and will be cut off in results.` }];
        return [];
      }),
  },
  {
    id: "onpage.description-missing",
    category: "ON_PAGE", severity: "MEDIUM", effort: "LOW",
    title: "Pages without a meta description",
    why: "The description is the snippet under your title in search results. A good one lifts the share of people who click.",
    fix: "Write a unique 70–160 character summary that includes a reason to click.",
    run: ({ indexable }) => indexable.filter((p) => !p.metaDescription).map((p) => ({ pageUrl: p.url, message: "No meta description." })),
  },
  {
    id: "onpage.description-duplicate",
    category: "ON_PAGE", severity: "MEDIUM", effort: "LOW",
    title: "Duplicate meta descriptions",
    why: "Identical snippets make different pages look like the same result.",
    fix: "Write a distinct description for each page.",
    run: ({ indexable }) => duplicateFindings(duplicatesBy(indexable, (p) => p.metaDescription), "Description"),
  },
  {
    id: "onpage.description-length",
    category: "ON_PAGE", severity: "LOW", effort: "LOW",
    title: "Descriptions too short or too long",
    why: "Google truncates descriptions past roughly 160 characters, and very short ones don't give people a reason to click.",
    fix: "Keep descriptions between 70 and 160 characters.",
    run: ({ indexable }) =>
      indexable.flatMap((p) => {
        const d = p.metaDescription;
        if (!d) return [];
        if (d.length < DESCRIPTION_MIN_CHARS) return [{ pageUrl: p.url, message: `Description is only ${d.length} characters.` }];
        if (d.length > DESCRIPTION_MAX_CHARS + 10) return [{ pageUrl: p.url, message: `Description is ${d.length} characters and will be truncated.` }];
        return [];
      }),
  },
  {
    id: "onpage.h1-missing",
    category: "ON_PAGE", severity: "HIGH", effort: "LOW",
    title: "Pages without an H1",
    why: "The H1 is the page's main headline. It tells visitors and search engines what the page is about.",
    fix: "Add exactly one H1 that states the page's topic and includes its main keyword.",
    run: ({ indexable }) => indexable.filter((p) => p.headingCounts.h1 === 0).map((p) => ({ pageUrl: p.url, message: "No H1 heading." })),
  },
  {
    id: "onpage.h1-multiple",
    category: "ON_PAGE", severity: "MEDIUM", effort: "LOW",
    title: "Pages with more than one H1",
    why: "Several H1s dilute the page's main topic.",
    fix: "Keep one H1 and demote the rest to H2/H3.",
    run: ({ indexable }) => indexable.filter((p) => p.headingCounts.h1 > 1).map((p) => ({ pageUrl: p.url, message: `${p.headingCounts.h1} H1 headings.` })),
  },
  {
    id: "onpage.h1-duplicate",
    category: "ON_PAGE", severity: "LOW", effort: "LOW",
    title: "Duplicate H1 headings",
    why: "Pages with the same main headline look interchangeable to search engines.",
    fix: "Make each page's H1 specific to that page.",
    run: ({ indexable }) => duplicateFindings(duplicatesBy(indexable, (p) => p.h1[0] ?? null), "H1"),
  },
  {
    id: "onpage.heading-skipped",
    category: "ON_PAGE", severity: "LOW", effort: "LOW",
    title: "Skipped heading levels",
    why: "Jumping from H2 to H4 breaks the outline that search engines and screen readers use to understand the page.",
    fix: "Nest headings in order: H1 → H2 → H3, without skipping a level.",
    run: ({ indexable }) =>
      indexable.flatMap((p) => {
        for (let i = 1; i < p.headingLevels.length; i++) {
          if (p.headingLevels[i] - p.headingLevels[i - 1] > 1) return [{ pageUrl: p.url, message: `An H${p.headingLevels[i]} follows an H${p.headingLevels[i - 1]} with nothing in between.` }];
        }
        return [];
      }),
  },
  {
    id: "onpage.no-subheadings",
    category: "ON_PAGE", severity: "LOW", effort: "LOW",
    title: "Long pages without subheadings",
    why: "Walls of text are hard to scan, and H2s are where secondary keywords naturally live.",
    fix: "Break the content into sections with descriptive H2 headings.",
    run: ({ indexable }) => indexable.filter((p) => p.wordCount > 400 && p.headingCounts.h2 === 0).map((p) => ({ pageUrl: p.url, message: `${p.wordCount} words with no H2 headings.` })),
  },
  {
    id: "onpage.thin-content",
    category: "ON_PAGE", severity: "MEDIUM", effort: "HIGH",
    title: "Thin content",
    why: "Pages with very little text rarely satisfy a search, and are unlikely to rank against fuller answers.",
    fix: "Expand the page with what visitors actually want to know — aim for 300+ words, more for service and article pages.",
    run: ({ indexable }) => indexable.filter((p) => p.wordCount < 300 && !isUtility(p)).map((p) => ({ pageUrl: p.url, message: `Only ${p.wordCount} words of content.` })),
  },
  {
    id: "onpage.readability-low",
    category: "ON_PAGE", severity: "LOW", effort: "MEDIUM",
    title: "Hard-to-read content",
    why: "Dense, long-sentence writing loses readers. A Flesch score below 50 is difficult for most audiences.",
    fix: "Shorten sentences, use simpler words, and split long paragraphs. Target a score of 60–70.",
    run: ({ indexable }) =>
      indexable.flatMap((p) => {
        if (p.wordCount < 150) return [];
        const score = fleschReadingEase(p.bodyText);
        return score !== null && score < 50 ? [{ pageUrl: p.url, message: `Readability score ${score}/100 (Flesch Reading Ease).`, details: { score } }] : [];
      }),
  },
  {
    id: "onpage.lang-missing",
    category: "ON_PAGE", severity: "LOW", effort: "LOW",
    title: "Pages without a language attribute",
    why: "The lang attribute helps search engines and screen readers pick the right language and pronunciation.",
    fix: "Add `<html lang=\"en\">` (use the right language code).",
    run: ({ indexable }) => indexable.filter((p) => !p.lang).map((p) => ({ pageUrl: p.url, message: "The <html> tag has no lang attribute." })),
  },
  {
    id: "onpage.focus-keyword",
    category: "ON_PAGE", severity: "MEDIUM", effort: "LOW",
    title: "Focus keyword missing from key places",
    why: "For the keyword you want a page to rank for, the title, H1 and opening paragraph are where search engines look first.",
    fix: "Work the focus keyword naturally into the title, the H1 and the first 100 words.",
    run: ({ indexable, focusKeywords }) =>
      indexable.flatMap((p) => {
        const keyword = focusKeywords.get(p.url)?.toLowerCase();
        if (!keyword) return [];
        const missing: string[] = [];
        if (!(p.title ?? "").toLowerCase().includes(keyword)) missing.push("the title");
        if (!p.h1.some((h) => h.toLowerCase().includes(keyword))) missing.push("the H1");
        if (!p.bodyText.slice(0, 700).toLowerCase().includes(keyword)) missing.push("the first 100 words");
        return missing.length ? [{ pageUrl: p.url, message: `“${keyword}” isn't in ${missing.join(", ")}.`, details: { keyword, missing } }] : [];
      }),
  },
  {
    id: "onpage.keyword-stuffing",
    category: "ON_PAGE", severity: "MEDIUM", effort: "LOW",
    title: "Focus keyword overused",
    why: "Repeating a keyword unnaturally is a spam signal and hurts readability.",
    fix: "Rewrite so the keyword appears naturally — around 0.5–1.5% of the words — and use variations.",
    run: ({ indexable, focusKeywords }) =>
      indexable.flatMap((p) => {
        const keyword = focusKeywords.get(p.url);
        if (!keyword || p.wordCount < 100) return [];
        const density = computeKeywordDensity(p.bodyText, keyword);
        return density > 3 ? [{ pageUrl: p.url, message: `“${keyword}” makes up ${density}% of the text (aim for under 2%).` }] : [];
      }),
  },
  {
    id: "onpage.stale-content",
    category: "ON_PAGE", severity: "LOW", effort: "MEDIUM",
    title: "Content not updated in a year",
    why: "Search engines favour fresh content for topics that change, and visitors distrust outdated pages.",
    fix: "Review these pages, refresh anything out of date, and republish.",
    run: ({ indexable }) =>
      indexable.flatMap((p) => {
        const modified = p.headers.lastModified ? Date.parse(p.headers.lastModified) : NaN;
        return Number.isFinite(modified) && Date.now() - modified > STALE_MS ? [{ pageUrl: p.url, message: `Last modified ${new Date(modified).toISOString().slice(0, 10)}.` }] : [];
      }),
  },
  {
    id: "duplicate.exact",
    category: "DUPLICATE_CONTENT", severity: "HIGH", effort: "MEDIUM",
    title: "Pages with identical content",
    why: "When several URLs show the same text, search engines pick one to rank and ignore the rest, and your own pages compete against each other.",
    fix: "Keep one version. 301-redirect the others to it, or set a canonical tag pointing at the version to keep.",
    run: ({ indexable }) => {
      const groups = duplicatesBy(indexable.filter((p) => p.wordCount >= 50), (p) => p.textHash);
      return [...groups.values()].flatMap((list) =>
        list.map((page) => ({ pageUrl: page.url, message: `Identical text to ${list.length - 1} other page${list.length === 2 ? "" : "s"}, e.g. ${short(list.find((p) => p !== page)!.url)}.`, details: { sharedWith: list.filter((p) => p !== page).map((p) => p.url).slice(0, 5) } }))
      );
    },
  },
  {
    id: "duplicate.near",
    category: "DUPLICATE_CONTENT", severity: "MEDIUM", effort: "MEDIUM",
    title: "Pages with nearly identical content",
    why: "Near-duplicate pages compete with each other and dilute rankings.",
    fix: "Merge them, differentiate them, or canonicalize one to the other.",
    run: ({ nearDuplicates, pages }) => {
      // Exact duplicates are already reported by duplicate.exact — don't say it twice.
      const hash = new Map(pages.map((p) => [p.url, p.textHash]));
      return nearDuplicates
        .filter((d) => hash.get(d.urlA) !== hash.get(d.urlB))
        .map((d) => ({ pageUrl: d.urlA, message: `${Math.round(d.similarity * 100)}% similar to ${short(d.urlB)}.`, details: { other: d.urlB, similarity: d.similarity } }));
    },
  },
  {
    id: "duplicate.www-canonical",
    category: "DUPLICATE_CONTENT", severity: "MEDIUM", effort: "LOW",
    title: "www and non-www both serve the site",
    why: "If both versions answer separately, search engines see two copies of your whole site.",
    fix: "Redirect (301) one version to the other and use that version everywhere.",
    run: ({ site }) => (site.wwwCanonicalized === false ? [{ message: "The www and non-www versions of the site both load instead of redirecting to one." }] : []),
  },
];
