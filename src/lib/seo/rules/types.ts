import type { PageSignals, SiteSignals } from "../types";
import type { LighthouseResult } from "../lighthouse";

export type Severity = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
export type Category = "CRAWL" | "ON_PAGE" | "TECHNICAL" | "SECURITY" | "DUPLICATE_CONTENT" | "MOBILE" | "SCHEMA" | "LINKS" | "IMAGES";
export type Effort = "LOW" | "MEDIUM" | "HIGH";

export interface RuleContext {
  site: SiteSignals;
  /** Every page the crawler visited, including failures. */
  pages: PageSignals[];
  /** Pages that loaded as HTML with a 2xx status. */
  loaded: PageSignals[];
  /** Loaded pages a search engine may index. */
  indexable: PageSignals[];
  lighthouse: LighthouseResult | null;
  /** Near-duplicate page pairs found with embeddings (exact duplicates are found from hashes). */
  nearDuplicates: { urlA: string; urlB: string; similarity: number }[];
  /** Per-page focus keyword, when the user has set one. */
  focusKeywords: Map<string, string>;
  homepage: PageSignals | null;
}

export interface Finding {
  /** Absent for site-wide findings. */
  pageUrl?: string;
  message: string;
  details?: Record<string, unknown>;
}

export interface Rule {
  /** Stable forever — issue tracking (fixed/ignored) is keyed on it. */
  id: string;
  category: Category;
  severity: Severity;
  effort: Effort;
  title: string;
  /** One or two sentences, plain language: what goes wrong for search or users if this is left alone. */
  why: string;
  fix: string;
  run(ctx: RuleContext): Finding[];
}

export interface IssueRecord {
  ruleId: string;
  category: Category;
  severity: Severity;
  effort: Effort;
  pageUrl: string | null;
  message: string;
  fixSuggestion: string;
  details: Record<string, unknown> | null;
}

export const MAX_FINDINGS_PER_RULE = 100;

/** Helper: the last path segment or host, for compact messages. */
export function short(url: string): string {
  try {
    const u = new URL(url);
    return `${u.pathname === "/" ? u.hostname : u.pathname}${u.search}`;
  } catch {
    return url;
  }
}
