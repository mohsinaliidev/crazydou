import { describe, expect, it } from "vitest";
import { computeScores, diffAudits, groupIssues } from "./scoring";

const issue = (category: "ON_PAGE" | "CRAWL" | "SECURITY", severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW", pageUrl: string | null = "https://x.com/a") => ({ category, severity, pageUrl, ruleId: `${category}.${severity}`, effort: "LOW" });

describe("computeScores", () => {
  it("scores a clean site 100", () => {
    expect(computeScores([], 20)).toEqual({ overall: 100, groups: { crawl: 100, onpage: 100, links: 100, images: 100, speed: 100, technical: 100 } });
  });

  it("doesn't punish a big site for having more pages", () => {
    const one = (n: number) => Array.from({ length: n }, (_, i) => issue("ON_PAGE", "MEDIUM", `https://x.com/${i}`));
    expect(computeScores(one(10), 10).groups.onpage).toBe(computeScores(one(100), 100).groups.onpage);
  });

  it("counts site-wide findings in full and lets critical ones pull the overall down", () => {
    const healthy = computeScores([], 10).overall;
    const brokenTls = computeScores([issue("SECURITY", "CRITICAL", null)], 10);
    expect(brokenTls.groups.technical).toBe(60);
    expect(brokenTls.overall).toBeLessThan(healthy - 8);
  });

  it("never goes below 0 or above 100", () => {
    const awful = Array.from({ length: 200 }, () => issue("CRAWL", "CRITICAL", null));
    const s = computeScores(awful, 1);
    expect(s.overall).toBeGreaterThanOrEqual(0);
    expect(s.groups.crawl).toBe(0);
  });

  it("orders severity sensibly", () => {
    const at = (sev: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW") => computeScores([issue("ON_PAGE", sev)], 1).groups.onpage;
    expect(at("CRITICAL")).toBeLessThan(at("HIGH"));
    expect(at("HIGH")).toBeLessThan(at("MEDIUM"));
    expect(at("MEDIUM")).toBeLessThan(at("LOW"));
  });
});

describe("groupIssues", () => {
  it("prioritizes widespread, severe, cheap-to-fix problems", () => {
    const groups = groupIssues([
      ...Array.from({ length: 6 }, (_, i) => ({ ...issue("ON_PAGE", "HIGH", `https://x.com/${i}`), ruleId: "onpage.title-duplicate", effort: "LOW" })),
      { ...issue("CRAWL", "LOW", null), ruleId: "crawl.robots-missing", effort: "LOW" },
      { ...issue("ON_PAGE", "MEDIUM", "https://x.com/t"), ruleId: "onpage.thin-content", effort: "HIGH" },
      { ...issue("ON_PAGE", "HIGH", "https://x.com/z"), ruleId: null, effort: null },
    ]);
    // Widespread + severe + cheap first; then a trivial fix beats a medium issue that needs a rewrite.
    expect(groups.map((g) => g.ruleId)).toEqual(["onpage.title-duplicate", "crawl.robots-missing", "onpage.thin-content"]);
    expect(groups[0]).toMatchObject({ count: 6, severity: "HIGH" });
    expect(groups[0].pages).toHaveLength(6);
  });
});

describe("diffAudits", () => {
  const i = (ruleId: string, pageUrl: string | null) => ({ ruleId, pageUrl });
  it("counts what's new, fixed and unchanged", () => {
    const diff = diffAudits([i("a", "/1"), i("a", "/2"), i("b", null)], [i("a", "/1"), i("c", "/3")], { current: 80, previous: 70 });
    expect(diff).toEqual({ newIssues: 2, fixedIssues: 1, persisting: 1, scoreDelta: 10 });
  });
  it("has nothing to compare on the first audit", () => {
    expect(diffAudits([i("a", null)], null, { current: 80, previous: null })).toEqual({ newIssues: 0, fixedIssues: 0, persisting: 0, scoreDelta: null });
  });
});
