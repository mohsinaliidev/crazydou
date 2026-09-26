import type { Category, Effort, Severity } from "./rules/types";

export const SCORE_GROUPS = [
  { id: "crawl", label: "Crawlability & indexing", categories: ["CRAWL"], weight: 20 },
  { id: "onpage", label: "On-page & content", categories: ["ON_PAGE", "DUPLICATE_CONTENT"], weight: 25 },
  { id: "links", label: "Links", categories: ["LINKS"], weight: 15 },
  { id: "images", label: "Images", categories: ["IMAGES"], weight: 10 },
  { id: "speed", label: "Speed & mobile", categories: ["TECHNICAL", "MOBILE"], weight: 15 },
  { id: "technical", label: "Security & structured data", categories: ["SECURITY", "SCHEMA"], weight: 15 },
] as const satisfies readonly { id: string; label: string; categories: readonly Category[]; weight: number }[];

export type ScoreGroupId = (typeof SCORE_GROUPS)[number]["id"];

export const SEVERITY_WEIGHT: Record<Severity, number> = { CRITICAL: 10, HIGH: 5, MEDIUM: 2, LOW: 0.7 };
const EFFORT_COST: Record<Effort, number> = { LOW: 1, MEDIUM: 2, HIGH: 3 };

interface Scorable {
  category: Category;
  severity: Severity;
  pageUrl: string | null;
}

export interface Scores {
  overall: number;
  groups: Record<ScoreGroupId, number>;
}

/**
 * Page-level findings are averaged over the number of pages (so a 200-page
 * site isn't punished just for being big), site-wide findings count in full.
 * Critical findings also pull the overall score down directly: a site with a
 * broken certificate shouldn't score 90 because its titles are fine.
 */
export function computeScores(issues: Scorable[], loadedPageCount: number): Scores {
  const pages = Math.max(1, loadedPageCount);
  const groups = {} as Record<ScoreGroupId, number>;
  let weighted = 0;

  for (const group of SCORE_GROUPS) {
    let pageLoad = 0;
    let siteLoad = 0;
    for (const issue of issues) {
      if (!(group.categories as readonly Category[]).includes(issue.category)) continue;
      if (issue.pageUrl) pageLoad += SEVERITY_WEIGHT[issue.severity];
      else siteLoad += SEVERITY_WEIGHT[issue.severity];
    }
    const penalty = Math.min(100, (pageLoad / pages) * 12 + siteLoad * 4);
    groups[group.id] = Math.round(100 - penalty);
    weighted += groups[group.id] * group.weight;
  }

  const totalWeight = SCORE_GROUPS.reduce((n, g) => n + g.weight, 0);
  const criticalCount = issues.filter((i) => i.severity === "CRITICAL").length;
  const overall = Math.max(0, Math.round(weighted / totalWeight) - Math.min(24, criticalCount * 8));
  return { overall, groups };
}

export interface IssueGroup {
  ruleId: string;
  severity: Severity;
  effort: Effort;
  category: Category;
  count: number;
  pages: string[];
  /** Higher = fix sooner: severity × how widespread ÷ how much work. */
  priority: number;
}

interface Groupable extends Scorable {
  ruleId: string | null;
  effort: Effort | string | null;
}

export function groupIssues(issues: Groupable[]): IssueGroup[] {
  const map = new Map<string, IssueGroup>();
  for (const issue of issues) {
    if (!issue.ruleId) continue;
    let group = map.get(issue.ruleId);
    if (!group) {
      group = { ruleId: issue.ruleId, severity: issue.severity, effort: (issue.effort as Effort) ?? "MEDIUM", category: issue.category, count: 0, pages: [], priority: 0 };
      map.set(issue.ruleId, group);
    }
    group.count++;
    if (issue.pageUrl && !group.pages.includes(issue.pageUrl)) group.pages.push(issue.pageUrl);
    if (SEVERITY_WEIGHT[issue.severity] > SEVERITY_WEIGHT[group.severity]) group.severity = issue.severity;
  }
  for (const group of map.values()) {
    group.priority = Math.round(((SEVERITY_WEIGHT[group.severity] * Math.min(group.count, 10)) / EFFORT_COST[group.effort]) * 10) / 10;
  }
  return [...map.values()].sort((a, b) => b.priority - a.priority);
}

export interface AuditDiff {
  newIssues: number;
  fixedIssues: number;
  persisting: number;
  scoreDelta: number | null;
}

const key = (i: { ruleId: string | null; pageUrl: string | null }) => `${i.ruleId ?? "?"}|${i.pageUrl ?? ""}`;

export function diffAudits(
  current: { ruleId: string | null; pageUrl: string | null }[],
  previous: { ruleId: string | null; pageUrl: string | null }[] | null,
  scores: { current: number | null; previous: number | null }
): AuditDiff {
  if (!previous) return { newIssues: 0, fixedIssues: 0, persisting: 0, scoreDelta: null };
  const before = new Set(previous.map(key));
  const now = new Set(current.map(key));
  let persisting = 0;
  for (const k of now) if (before.has(k)) persisting++;
  return {
    newIssues: now.size - persisting,
    fixedIssues: before.size - persisting,
    persisting,
    scoreDelta: scores.current !== null && scores.previous !== null ? scores.current - scores.previous : null,
  };
}
