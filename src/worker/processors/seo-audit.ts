import type { Job } from "bullmq";
import { prisma } from "@/lib/prisma";
import type { SeoAuditJob } from "@/lib/queue/queues";
import type { IssueCategory, IssueSeverity } from "@prisma/client";

const SEVERITY_WEIGHT: Record<IssueSeverity, number> = {
  CRITICAL: 5,
  HIGH: 3,
  MEDIUM: 1,
  LOW: 0.5,
};

interface NewIssue {
  category: IssueCategory;
  severity: IssueSeverity;
  pageUrl?: string;
  message: string;
  fixSuggestion?: string;
}

export async function processSeoAudit(job: Job<SeoAuditJob>) {
  const { auditRunId } = job.data;

  const auditRun = await prisma.auditRun.findUnique({
    where: { id: auditRunId },
    include: { pageCrawls: true },
  });
  if (!auditRun) return;

  const websiteLinks = await prisma.linkRecord.findMany({
    where: { websiteId: auditRun.websiteId },
  });

  const issues = buildIssues(auditRun.pageCrawls, websiteLinks);

  await prisma.auditIssue.deleteMany({ where: { auditRunId } });
  if (issues.length > 0) {
    await prisma.auditIssue.createMany({
      data: issues.map((issue) => ({ auditRunId, ...issue })),
    });
  }

  const healthScore = computeHealthScore(issues);

  await prisma.auditRun.update({
    where: { id: auditRunId },
    data: { status: "COMPLETED", healthScore, completedAt: new Date() },
  });
}

function buildIssues(
  pages: {
    url: string;
    statusCode: number | null;
    title: string | null;
    metaDescription: string | null;
    h1Count: number;
    wordCount: number;
    indexable: boolean;
    crawlDepth: number;
  }[],
  links: { sourceUrl: string; targetUrl: string; type: string; status: string }[]
): NewIssue[] {
  const issues: NewIssue[] = [];

  const titleCounts = countBy(pages, (p) => p.title);
  const descriptionCounts = countBy(pages, (p) => p.metaDescription);
  const internalTargets = new Set(
    links.filter((l) => l.type === "INTERNAL").map((l) => l.targetUrl)
  );

  for (const page of pages) {
    if (page.statusCode === null || page.statusCode >= 400) {
      issues.push({
        category: "CRAWL",
        severity: "CRITICAL",
        pageUrl: page.url,
        message: `Page returned ${page.statusCode ?? "no response"}.`,
        fixSuggestion: "Fix the server error or remove/redirect the broken page.",
      });
      continue; // other checks aren't meaningful for a page that didn't load
    }

    if (!page.title) {
      issues.push({
        category: "ON_PAGE",
        severity: "HIGH",
        pageUrl: page.url,
        message: "Missing meta title.",
        fixSuggestion: "Add a unique, keyword-led title tag (50-60 characters).",
      });
    } else if ((titleCounts.get(page.title) ?? 0) > 1) {
      issues.push({
        category: "ON_PAGE",
        severity: "HIGH",
        pageUrl: page.url,
        message: `Duplicate meta title: "${page.title}".`,
        fixSuggestion: "Give every page a unique title.",
      });
    }

    if (!page.metaDescription) {
      issues.push({
        category: "ON_PAGE",
        severity: "MEDIUM",
        pageUrl: page.url,
        message: "Missing meta description.",
        fixSuggestion: "Add a 140-160 character description with a clear CTA.",
      });
    } else if ((descriptionCounts.get(page.metaDescription) ?? 0) > 1) {
      issues.push({
        category: "ON_PAGE",
        severity: "MEDIUM",
        pageUrl: page.url,
        message: "Duplicate meta description.",
        fixSuggestion: "Write a unique description for every page.",
      });
    }

    if (page.h1Count === 0) {
      issues.push({
        category: "ON_PAGE",
        severity: "CRITICAL",
        pageUrl: page.url,
        message: "Missing H1 tag.",
        fixSuggestion: "Add exactly one H1 containing the page's primary keyword.",
      });
    } else if (page.h1Count > 1) {
      issues.push({
        category: "ON_PAGE",
        severity: "HIGH",
        pageUrl: page.url,
        message: `Page has ${page.h1Count} H1 tags.`,
        fixSuggestion: "Keep exactly one H1 per page.",
      });
    }

    if (page.wordCount < 300) {
      issues.push({
        category: "ON_PAGE",
        severity: "MEDIUM",
        pageUrl: page.url,
        message: `Thin content: ${page.wordCount} words.`,
        fixSuggestion: "Expand the content — aim for 500+ words depending on page type.",
      });
    }

    if (!page.indexable) {
      issues.push({
        category: "CRAWL",
        severity: "LOW",
        pageUrl: page.url,
        message: "Page is marked noindex.",
        fixSuggestion: "Confirm this is intentional; remove noindex if the page should rank.",
      });
    }

    if (page.crawlDepth > 0 && !internalTargets.has(page.url)) {
      issues.push({
        category: "LINKS",
        severity: "MEDIUM",
        pageUrl: page.url,
        message: "Orphan page: no internal links point to it.",
        fixSuggestion: "Link to this page from at least 3 relevant pages.",
      });
    }
  }

  for (const link of links) {
    if (link.status === "BROKEN") {
      issues.push({
        category: "LINKS",
        severity: link.type === "INTERNAL" ? "HIGH" : "MEDIUM",
        pageUrl: link.sourceUrl,
        message: `Broken ${link.type.toLowerCase()} link to ${link.targetUrl}.`,
        fixSuggestion: "Fix or remove the link.",
      });
    }
  }

  return issues;
}

function countBy<T>(items: T[], key: (item: T) => string | null): Map<string, number> {
  const counts = new Map<string, number>();
  for (const item of items) {
    const value = key(item);
    if (!value) continue;
    counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  return counts;
}

function computeHealthScore(issues: NewIssue[]): number {
  const penalty = issues.reduce((sum, issue) => sum + SEVERITY_WEIGHT[issue.severity], 0);
  return Math.max(0, Math.min(100, Math.round(100 - penalty)));
}
