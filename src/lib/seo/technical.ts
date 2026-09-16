import { cosineSimilarity } from "./clustering";

export interface UrlStructureIssue {
  url: string;
  reasons: string[];
}

/**
 * SEO-friendly URL rules from the spec: lowercase, hyphens (not
 * underscores/spaces), no query parameters. Pure string checks.
 */
export function checkUrlStructure(url: string): UrlStructureIssue | null {
  const reasons: string[] = [];
  const parsed = new URL(url);

  if (parsed.pathname !== parsed.pathname.toLowerCase()) {
    reasons.push("contains uppercase characters");
  }
  if (parsed.pathname.includes("_")) {
    reasons.push("uses underscores instead of hyphens");
  }
  if (parsed.pathname.includes(" ") || parsed.pathname.includes("%20")) {
    reasons.push("contains spaces");
  }
  if ([...parsed.searchParams.keys()].length > 0) {
    reasons.push("has query parameters");
  }

  return reasons.length > 0 ? { url, reasons } : null;
}

export interface TrailingSlashReport {
  consistent: boolean;
  withSlash: number;
  withoutSlash: number;
}

/** Sitewide consistency, not a per-page correctness rule — a mix is the issue. */
export function checkTrailingSlashConsistency(urls: string[]): TrailingSlashReport {
  let withSlash = 0;
  let withoutSlash = 0;

  for (const url of urls) {
    const path = new URL(url).pathname;
    if (path === "/") continue; // homepage is exempt
    if (path.endsWith("/")) withSlash += 1;
    else withoutSlash += 1;
  }

  return { consistent: withSlash === 0 || withoutSlash === 0, withSlash, withoutSlash };
}

export function isContentStale(lastModified: string | null, staleAfterDays = 180): boolean {
  if (!lastModified) return false; // unknown, not necessarily stale
  const modifiedDate = new Date(lastModified);
  if (Number.isNaN(modifiedDate.getTime())) return false;
  const ageDays = (Date.now() - modifiedDate.getTime()) / (1000 * 60 * 60 * 24);
  return ageDays > staleAfterDays;
}

export interface DuplicatePagePair {
  urlA: string;
  urlB: string;
  similarity: number;
}

/**
 * Pairwise cosine similarity over page body-text embeddings from the AI
 * provider layer. Same caveat as keyword clustering: with the mock
 * provider's word-overlap embedding, this catches near-identical text
 * (e.g. boilerplate/template pages) but won't catch true paraphrased
 * duplicates — that needs a real embedding model (Ollama).
 */
export async function findDuplicateContent(
  pages: { url: string; bodyText: string }[],
  embed: (text: string) => Promise<number[]>,
  opts: { similarityThreshold?: number; minWordCount?: number } = {}
): Promise<DuplicatePagePair[]> {
  const threshold = opts.similarityThreshold ?? 0.95;
  const minWordCount = opts.minWordCount ?? 50;

  const candidates = pages.filter((p) => p.bodyText.split(/\s+/).length >= minWordCount);
  const embeddings = await Promise.all(candidates.map((p) => embed(p.bodyText.slice(0, 2000))));

  const duplicates: DuplicatePagePair[] = [];
  for (let i = 0; i < candidates.length; i++) {
    for (let j = i + 1; j < candidates.length; j++) {
      const similarity = cosineSimilarity(embeddings[i], embeddings[j]);
      if (similarity >= threshold) {
        duplicates.push({ urlA: candidates[i].url, urlB: candidates[j].url, similarity });
      }
    }
  }
  return duplicates;
}
