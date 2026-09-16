/**
 * Keyword expansion via Google's public autocomplete endpoint — confirmed
 * working with plain fetch (no browser, no API key). Scraping Google's
 * actual search-results HTML for "People Also Ask" / related searches was
 * tested and does NOT work reliably without a real browser (Google serves
 * a JS-rendered shell to non-browser clients) — that expansion method is
 * deliberately not implemented rather than shipped broken. See the
 * blueprint's "Honest constraints" section.
 */
const AUTOCOMPLETE_ENDPOINT = "https://suggestqueries.google.com/complete/search";
const QUESTION_PREFIXES = ["who", "what", "how", "why", "where", "when"];
const FETCH_TIMEOUT_MS = 8_000;

export async function fetchAutocomplete(query: string): Promise<string[]> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const url = `${AUTOCOMPLETE_ENDPOINT}?client=firefox&q=${encodeURIComponent(query)}`;
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) return [];
    const data = (await response.json()) as [string, string[]];
    return data[1] ?? [];
  } catch {
    return [];
  } finally {
    clearTimeout(timeout);
  }
}

export interface ExpandedKeyword {
  term: string;
  source: "PRIMARY" | "EXPANSION";
}

/**
 * Combines three of the spec's seed-expansion methods that are actually
 * achievable without a browser: raw autocomplete, the alphabet-soup method
 * (seed + each letter), and question-based variants.
 */
export async function expandKeywords(
  seedKeyword: string,
  opts: { maxResults?: number } = {}
): Promise<ExpandedKeyword[]> {
  const maxResults = opts.maxResults ?? 80;
  const seen = new Set<string>([seedKeyword.toLowerCase()]);
  const results: ExpandedKeyword[] = [{ term: seedKeyword, source: "PRIMARY" }];

  const queries = [
    seedKeyword,
    ..."abcdefghijklmnopqrstuvwxyz".split("").map((letter) => `${seedKeyword} ${letter}`),
    ...QUESTION_PREFIXES.map((prefix) => `${prefix} ${seedKeyword}`),
  ];

  // Google's suggest endpoint has no published rate limit, but firing 30+
  // requests in a tight loop is bad citizenship — small concurrency cap.
  const CONCURRENCY = 5;
  for (let i = 0; i < queries.length && results.length < maxResults; i += CONCURRENCY) {
    const batch = queries.slice(i, i + CONCURRENCY);
    const batchResults = await Promise.all(batch.map(fetchAutocomplete));

    for (const suggestions of batchResults) {
      for (const term of suggestions) {
        const key = term.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        results.push({ term, source: "EXPANSION" });
        if (results.length >= maxResults) break;
      }
    }
  }

  return results;
}

export type KeywordIntent = "INFORMATIONAL" | "NAVIGATIONAL" | "COMMERCIAL" | "TRANSACTIONAL";

const TRANSACTIONAL_HINTS = ["buy", "price", "cost", "order", "cheap", "deal", "discount", "near me"];
const COMMERCIAL_HINTS = ["best", "top", "vs", "review", "compare", "alternative"];
const INFORMATIONAL_HINTS = ["how", "what", "why", "guide", "tips", "learn", "who", "when", "where"];

/**
 * Heuristic, not ML-based: matches the spec's "auto-detects search intent"
 * requirement with keyword-pattern rules. Good enough to bucket keywords
 * for clustering; not a substitute for a trained intent classifier.
 */
export function classifyIntent(term: string): KeywordIntent {
  const lower = term.toLowerCase();
  if (TRANSACTIONAL_HINTS.some((hint) => lower.includes(hint))) return "TRANSACTIONAL";
  if (COMMERCIAL_HINTS.some((hint) => lower.includes(hint))) return "COMMERCIAL";
  if (INFORMATIONAL_HINTS.some((hint) => lower.includes(hint))) return "INFORMATIONAL";
  return "NAVIGATIONAL";
}
