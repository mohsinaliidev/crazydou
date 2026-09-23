import type { Job } from "bullmq";
import { prisma } from "@/lib/prisma";
import type { SeoAuditJob } from "@/lib/queue/queues";
import type { IssueCategory, IssueSeverity } from "@prisma/client";
import { checkUrlStructure, checkTrailingSlashConsistency, isContentStale } from "@/lib/seo/technical";
import { isGenericFileName } from "@/lib/seo/images";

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

  const [websiteLinks, pageScores, technicalChecks, images] = await Promise.all([
    prisma.linkRecord.findMany({ where: { websiteId: auditRun.websiteId } }),
    prisma.pageSEO.findMany({ where: { websiteId: auditRun.websiteId } }),
    prisma.technicalCheck.findMany({ where: { auditRunId } }),
    prisma.imageAsset.findMany({ where: { page: { websiteId: auditRun.websiteId } } }),
  ]);

  const loadedPages = auditRun.pageCrawls.filter((p) => p.statusCode !== null && p.statusCode < 400);

  const issues = [
    ...buildIssues(auditRun.pageCrawls, websiteLinks),
    ...buildReadabilityIssues(pageScores),
    ...buildTechnicalIssues(technicalChecks),
    ...buildHeadingHierarchyIssues(auditRun.pageCrawls),
    ...buildImageIssues(images),
    ...buildUrlStructureIssues(loadedPages.map((p) => p.url)),
    ...buildFreshnessIssues(loadedPages),
  ];

  await prisma.auditIssue.deleteMany({ where: { auditRunId } });
  if (issues.length > 0) {
    await prisma.auditIssue.createMany({
      data: issues.map((issue) => ({ auditRunId, ...issue })),
    });
  }

  const healthScore = computeHealthScore(issues, loadedPages.length);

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

function buildReadabilityIssues(
  pages: { url: string; readabilityScore: unknown }[]
): NewIssue[] {
  const issues: NewIssue[] = [];
  for (const page of pages) {
    const score = page.readabilityScore === null ? null : Number(page.readabilityScore);
    if (score !== null && score < 50) {
      issues.push({
        category: "ON_PAGE",
        severity: "MEDIUM",
        pageUrl: page.url,
        message: `Low readability score (${score}/100, Flesch Reading Ease).`,
        fixSuggestion: "Shorten sentences and use simpler words — target 60-70.",
      });
    }
  }
  return issues;
}

function buildTechnicalIssues(
  checks: {
    checkType: string;
    metricName: string;
    passed: boolean;
    value: string | null;
    target: string | null;
  }[]
): NewIssue[] {
  const issues: NewIssue[] = [];
  for (const check of checks) {
    if (check.passed) continue;

    if (check.checkType === "SECURITY") {
      issues.push({
        category: "SECURITY",
        severity: check.metricName === "https" ? "CRITICAL" : "MEDIUM",
        message: `Failed security check: ${check.metricName} (got "${check.value}").`,
        fixSuggestion: securityFix(check.metricName),
      });
    } else if (check.checkType === "CRAWLABILITY") {
      issues.push({
        category: "CRAWL",
        severity: "MEDIUM",
        message: `${check.metricName}: ${check.value}.`,
        fixSuggestion: crawlabilityFix(check.metricName),
      });
    } else if (check.checkType === "MOBILE") {
      issues.push({
        category: "MOBILE",
        severity: "HIGH",
        message: mobileMessage(check.metricName, check.value),
        fixSuggestion: mobileFix(check.metricName),
      });
    } else if (check.checkType === "DUPLICATE_CONTENT") {
      issues.push({
        category: "DUPLICATE_CONTENT",
        severity: "MEDIUM",
        message: `${check.metricName}: ${check.value}.`,
        fixSuggestion: "Differentiate or canonicalize one of the two pages.",
      });
    } else if (check.checkType === "CORE_WEB_VITALS") {
      issues.push({
        category: "TECHNICAL",
        severity: check.metricName === "largest-contentful-paint" ? "CRITICAL" : "HIGH",
        message: `${cwvLabel(check.metricName)}: ${check.value} (target ${check.target}).`,
        fixSuggestion: cwvFix(check.metricName),
      });
    }
  }
  return issues;
}

function mobileMessage(metricName: string, value: string | null): string {
  switch (metricName) {
    case "viewport-meta-coverage":
      return `Viewport meta tag coverage: ${value}.`;
    case "tap-target-sizing":
      return "Some tap targets (buttons/links) are too small or too close together for mobile.";
    case "mobile-font-size":
      return "Body text is smaller than the recommended minimum on mobile.";
    default:
      return `${metricName}: ${value}.`;
  }
}

function mobileFix(metricName: string): string {
  switch (metricName) {
    case "viewport-meta-coverage":
      return 'Add <meta name="viewport" content="width=device-width, initial-scale=1"> to every page.';
    case "tap-target-sizing":
      return "Make interactive elements at least 48x48px with adequate spacing.";
    case "mobile-font-size":
      return "Set a base font size of at least 16px for body text.";
    default:
      return "Review and fix this mobile-friendliness check.";
  }
}

function cwvLabel(metricName: string): string {
  switch (metricName) {
    case "largest-contentful-paint":
      return "Slow Largest Contentful Paint (LCP)";
    case "cumulative-layout-shift":
      return "High Cumulative Layout Shift (CLS)";
    case "total-blocking-time":
      return "High Total Blocking Time (a lab proxy for INP responsiveness)";
    default:
      return metricName;
  }
}

function cwvFix(metricName: string): string {
  switch (metricName) {
    case "largest-contentful-paint":
      return "Preload the hero image/font and reduce server response time.";
    case "cumulative-layout-shift":
      return "Add explicit width/height to images and ads so they don't shift content on load.";
    case "total-blocking-time":
      return "Defer or split up non-critical JavaScript to reduce main-thread blocking.";
    default:
      return "Review and fix this Core Web Vitals check.";
  }
}

function crawlabilityFix(metricName: string): string {
  switch (metricName) {
    case "sitemap.xml":
      return "Generate and submit an XML sitemap to Google Search Console.";
    case "www-canonicalization":
      return "301-redirect the www/non-www version that isn't canonical to the one that is.";
    default:
      return "Review and fix this crawlability check.";
  }
}

function securityFix(metricName: string): string {
  switch (metricName) {
    case "https":
      return "Serve the site over HTTPS with a valid SSL certificate.";
    case "http-to-https-redirect":
      return "301-redirect all HTTP requests to HTTPS.";
    case "strict-transport-security-header":
      return "Add a Strict-Transport-Security response header (HSTS).";
    case "x-content-type-options-header":
      return "Add an X-Content-Type-Options: nosniff response header.";
    default:
      return "Review and fix this security check.";
  }
}

function buildHeadingHierarchyIssues(
  pages: { url: string; h2Count: number; h3Count: number; h4Count: number }[]
): NewIssue[] {
  const issues: NewIssue[] = [];
  for (const page of pages) {
    if (page.h3Count > 0 && page.h2Count === 0) {
      issues.push({
        category: "ON_PAGE",
        severity: "MEDIUM",
        pageUrl: page.url,
        message: "Skipped heading level: H3 used without any H2.",
        fixSuggestion: "Restructure so H3s sit under an H2, not directly under H1.",
      });
    }
    if (page.h4Count > 0 && page.h3Count === 0) {
      issues.push({
        category: "ON_PAGE",
        severity: "LOW",
        pageUrl: page.url,
        message: "Skipped heading level: H4 used without any H3.",
        fixSuggestion: "Restructure so H4s sit under an H3.",
      });
    }
  }
  return issues;
}

function buildImageIssues(
  images: { originalUrl: string; altText: string | null; altTextStatus: string; fileName: string | null }[]
): NewIssue[] {
  const issues: NewIssue[] = [];
  for (const image of images) {
    if (image.altTextStatus === "MISSING") {
      issues.push({
        category: "IMAGES",
        severity: "HIGH",
        message: `Missing alt text: ${image.originalUrl}`,
        fixSuggestion: "Add descriptive alt text (max 125 characters).",
      });
    } else if (image.altText && ["image", "photo", "img"].includes(image.altText.toLowerCase().trim())) {
      issues.push({
        category: "IMAGES",
        severity: "MEDIUM",
        message: `Generic alt text "${image.altText}": ${image.originalUrl}`,
        fixSuggestion: "Replace with a specific description of the image content.",
      });
    }

    if (image.fileName && isGenericFileName(image.originalUrl)) {
      issues.push({
        category: "IMAGES",
        severity: "MEDIUM",
        message: `Generic file name: ${image.fileName}`,
        fixSuggestion: "Rename to a descriptive, hyphenated file name including a relevant keyword.",
      });
    }
  }
  return issues;
}

function buildUrlStructureIssues(urls: string[]): NewIssue[] {
  const issues: NewIssue[] = [];

  for (const url of urls) {
    const issue = checkUrlStructure(url);
    if (issue) {
      issues.push({
        category: "CRAWL",
        severity: "LOW",
        pageUrl: url,
        message: `URL structure: ${issue.reasons.join(", ")}.`,
        fixSuggestion: "Use lowercase, hyphen-separated URLs with no query parameters.",
      });
    }
  }

  const trailingSlash = checkTrailingSlashConsistency(urls);
  if (!trailingSlash.consistent) {
    issues.push({
      category: "CRAWL",
      severity: "LOW",
      message: `Inconsistent trailing slashes: ${trailingSlash.withSlash} with, ${trailingSlash.withoutSlash} without.`,
      fixSuggestion: "Pick one pattern (with or without a trailing slash) and 301-redirect the other.",
    });
  }

  return issues;
}

function buildFreshnessIssues(pages: { url: string; lastModified: Date | null }[]): NewIssue[] {
  const issues: NewIssue[] = [];
  for (const page of pages) {
    if (isContentStale(page.lastModified?.toISOString() ?? null)) {
      issues.push({
        category: "ON_PAGE",
        severity: "LOW",
        pageUrl: page.url,
        message: "Content hasn't been updated in 6+ months.",
        fixSuggestion: "Review and refresh the content, or update its publish date if still accurate.",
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

// Found live: a flat penalty sum bottoms out at 0 for almost any real
// multi-page site — 25 pages each missing a meta description (a single
// MEDIUM issue apiece) already exceeds the 100-point budget on its own,
// scoring a moderately-issued site identically to a catastrophically
// broken one. Normalizing by page count keeps the score meaningful
// regardless of how many pages were crawled — average issue severity
// per page, not total issue count, is what should drive the score.
function computeHealthScore(issues: NewIssue[], pageCount: number): number {
  const penalty = issues.reduce((sum, issue) => sum + SEVERITY_WEIGHT[issue.severity], 0);
  const avgPenaltyPerPage = penalty / Math.max(1, pageCount);
  return Math.max(0, Math.min(100, Math.round(100 - avgPenaltyPerPage * 7)));
}
