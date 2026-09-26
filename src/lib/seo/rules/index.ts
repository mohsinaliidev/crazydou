import { crawlRules } from "./crawl";
import { imageRules } from "./images";
import { linkRules } from "./links";
import { onPageRules } from "./onpage";
import { structuredRules } from "./structured";
import { technicalRules } from "./technical";
import { MAX_FINDINGS_PER_RULE, type Category, type IssueRecord, type Rule, type RuleContext, type Severity } from "./types";

export const ALL_RULES: Rule[] = [...crawlRules, ...onPageRules, ...linkRules, ...imageRules, ...technicalRules, ...structuredRules];

const RULES_BY_ID = new Map(ALL_RULES.map((r) => [r.id, r]));
if (RULES_BY_ID.size !== ALL_RULES.length) throw new Error("Duplicate SEO rule ids");

export const ruleById = (id: string) => RULES_BY_ID.get(id);

export interface RuleMeta {
  id: string;
  category: Category;
  severity: Severity;
  effort: Rule["effort"];
  title: string;
  why: string;
  fix: string;
}

export function ruleMeta(id: string): RuleMeta | null {
  const r = RULES_BY_ID.get(id);
  return r ? { id: r.id, category: r.category, severity: r.severity, effort: r.effort, title: r.title, why: r.why, fix: r.fix } : null;
}

/** Runs every rule. A rule that throws is skipped rather than failing the whole audit. */
export function runRules(ctx: RuleContext): IssueRecord[] {
  const issues: IssueRecord[] = [];
  for (const rule of ALL_RULES) {
    let findings;
    try {
      findings = rule.run(ctx);
    } catch (error) {
      console.error(`[seo] rule ${rule.id} failed:`, error);
      continue;
    }
    for (const finding of findings.slice(0, MAX_FINDINGS_PER_RULE)) {
      // A rule may raise its own severity for a specific finding (for example a very slow LCP).
      const severityOverride = finding.details?.severity as Severity | undefined;
      issues.push({
        ruleId: rule.id,
        category: rule.category,
        severity: severityOverride ?? rule.severity,
        effort: rule.effort,
        pageUrl: finding.pageUrl ?? null,
        message: finding.message,
        fixSuggestion: rule.fix,
        details: finding.details ?? null,
      });
    }
  }
  return issues;
}
