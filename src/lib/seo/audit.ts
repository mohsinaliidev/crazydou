import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getAITextProvider } from "@/lib/ai";
import { crawlSite, CrawlFailedError } from "./crawler";
import { runLighthouseAudit, type LighthouseResult } from "./lighthouse";
import { normalizePublicSite, InvalidSiteError } from "./net/public-url";
import { safeFetch } from "./net/safe-fetch";
import { buildEeatChecklist, computeContentScore, computeKeywordDensity, fleschReadingEase } from "./onpage";
import { ruleMeta, runRules } from "./rules";
import type { IssueRecord } from "./rules/types";
import { computeScores, diffAudits, groupIssues } from "./scoring";
import { findDuplicateContent } from "./technical";
import type { PageSignals, SiteSignals } from "./types";

const MAX_NEAR_DUPLICATE_PAGES = 30;
const MAX_LINK_RECORDS = 1500;

const json = (value: unknown) => value as Prisma.InputJsonValue;

/** What we keep per page: everything the UI and rules need, minus the bulky text. */
function slimSignals(page: PageSignals) {
  const { bodyText: _bodyText, images, links, ...rest } = page;
  void _bodyText;
  return {
    ...rest,
    images: images.slice(0, 40).map((i) => ({ src: i.src, alt: i.alt, width: i.width, height: i.height, loading: i.loading, sizeBytes: i.sizeBytes ?? null })),
    links: links.slice(0, 80).map((l) => ({ href: l.href, text: l.text, rel: l.rel, target: l.target, internal: l.internal })),
  };
}

function parseDate(value: string | null): Date | null {
  if (!value) return null;
  const t = Date.parse(value);
  return Number.isNaN(t) ? null : new Date(t);
}

async function persistPages(websiteId: string, auditRunId: string, pages: PageSignals[], site: SiteSignals) {
  await prisma.pageCrawl.createMany({
    data: pages.map((p) => ({
      auditRunId,
      url: p.url,
      statusCode: p.status,
      title: p.title,
      metaDescription: p.metaDescription,
      h1Count: p.headingCounts.h1, h2Count: p.headingCounts.h2, h3Count: p.headingCounts.h3,
      h4Count: p.headingCounts.h4, h5Count: p.headingCounts.h5, h6Count: p.headingCounts.h6,
      wordCount: p.wordCount,
      canonicalUrl: p.canonical,
      indexable: p.indexable,
      lastModified: parseDate(p.headers.lastModified),
      crawlDepth: p.crawlDepth,
      responseMs: p.ttfbMs,
      contentHash: p.textHash || null,
      signals: json(slimSignals(p)),
    })),
  });

  // Link inventory, replaced (not appended) on every audit.
  const statusByUrl = new Map(pages.map((p) => [p.finalUrl, p]));
  const externalStatus = new Map(site.externalLinkStatuses.map((l) => [l.url, l]));
  const records: Prisma.LinkRecordCreateManyInput[] = [];
  for (const page of pages) {
    for (const link of page.links) {
      if (records.length >= MAX_LINK_RECORDS) break;
      let status: "OK" | "BROKEN" | "REDIRECT" = "OK";
      if (link.internal) {
        const target = statusByUrl.get(link.href);
        if (target && target.status !== null && target.status >= 400) status = "BROKEN";
      } else {
        const ext = externalStatus.get(link.href);
        if (ext && (ext.status === 404 || ext.status === 410 || (ext.status ?? 0) >= 500)) status = "BROKEN";
        else if (ext?.redirected) status = "REDIRECT";
      }
      records.push({ websiteId, sourceUrl: page.finalUrl, targetUrl: link.href, anchorText: link.text || null, type: link.internal ? "INTERNAL" : "EXTERNAL", relAttributes: link.rel, status });
    }
  }
  await prisma.linkRecord.deleteMany({ where: { websiteId } });
  if (records.length) await prisma.linkRecord.createMany({ data: records });

  // Per-page on-page scoring and the image inventory (feeds the Pages and Images views).
  const focus = new Map((await prisma.pageSEO.findMany({ where: { websiteId }, select: { url: true, focusKeyword: true } })).map((p) => [p.url, p.focusKeyword]));
  for (const page of pages.filter((p) => p.status !== null && p.status < 400 && p.wordCount > 0)) {
    const readability = fleschReadingEase(page.bodyText);
    const eeat = buildEeatChecklist({ url: page.finalUrl, externalLinkCount: page.links.filter((l) => !l.internal).length, wordCount: page.wordCount, h1Count: page.headingCounts.h1 });
    const contentScore = computeContentScore({ readabilityScore: readability, eeat, wordCount: page.wordCount });
    const focusKeyword = focus.get(page.url);
    const density = focusKeyword ? computeKeywordDensity(page.bodyText, focusKeyword) : null;
    const fields = { headings: json(page.headingCounts), wordCount: page.wordCount, readabilityScore: readability, keywordDensity: density, eeatChecklist: json(eeat), contentScore };
    const saved = await prisma.pageSEO.upsert({
      where: { websiteId_url: { websiteId, url: page.url } },
      create: { websiteId, url: page.url, ...fields },
      update: fields,
    });
    await prisma.imageAsset.deleteMany({ where: { pageId: saved.id } });
    if (page.images.length) {
      await prisma.imageAsset.createMany({
        data: page.images.slice(0, 60).map((i) => ({
          pageId: saved.id,
          originalUrl: i.src,
          altText: i.alt,
          altTextStatus: i.alt === null ? ("MISSING" as const) : ("REVIEWED" as const),
          fileName: i.src.split("/").pop()?.split("?")[0] ?? null,
          sizeKb: i.sizeBytes ? Math.round(i.sizeBytes / 1024) : null,
          format: i.contentType?.split("/")[1] ?? null,
          hasLazyLoading: i.loading === "lazy",
        })),
      });
    }
  }
}

async function notifyWebhook(url: string, payload: Record<string, unknown>) {
  try {
    const res = await safeFetch(url, { method: "POST", body: JSON.stringify(payload), headers: { "Content-Type": "application/json" }, timeoutMs: 6_000 });
    if (res.status >= 400) console.warn(`[seo] webhook ${url} answered ${res.status}`);
  } catch (error) {
    console.warn(`[seo] webhook ${url} failed:`, (error as Error).message);
  }
}

export interface AuditResult {
  healthScore: number;
  issueCount: number;
}

/** Crawl → analyze → score → diff → notify. Marks the run FAILED (with a readable reason) instead of throwing. */
export async function runAudit(input: { websiteId: string; auditRunId: string }): Promise<AuditResult | null> {
  const { websiteId, auditRunId } = input;
  const website = await prisma.website.findUnique({ where: { id: websiteId } });
  if (!website) return null;

  const setProgress = (crawled: number, limit: number, stage: string) =>
    prisma.auditRun.update({ where: { id: auditRunId }, data: { summary: json({ progress: { crawled, limit, stage } }) } }).catch(() => undefined);

  await prisma.auditRun.update({ where: { id: auditRunId }, data: { status: "RUNNING", error: null } });

  try {
    // Re-check at audit time: DNS can change between registering a site and auditing it.
    const origin = await normalizePublicSite(website.domainUrl);

    let lastReported = 0;
    const lighthousePromise: Promise<LighthouseResult | null> = runLighthouseAudit(`${origin}/`);
    const { pages, site } = await crawlSite(origin, {
      maxPages: website.maxPages,
      onProgress: (crawled, limit) => {
        if (crawled - lastReported >= 3 || crawled === limit) {
          lastReported = crawled;
          void setProgress(crawled, limit, "crawling");
        }
      },
    });

    await setProgress(pages.length, website.maxPages, "analyzing");
    const lighthouse = await lighthousePromise;

    const loaded = pages.filter((p) => p.status !== null && p.status >= 200 && p.status < 300 && p.contentType?.includes("html"));

    // Near-duplicates need real embeddings; the mock provider's word-hash "embeddings" would invent matches.
    let nearDuplicates: { urlA: string; urlB: string; similarity: number }[] = [];
    const provider = getAITextProvider();
    if (provider.name === "ollama" && loaded.length > 1) {
      try {
        nearDuplicates = await findDuplicateContent(
          loaded.slice(0, MAX_NEAR_DUPLICATE_PAGES).map((p) => ({ url: p.url, bodyText: p.bodyText })),
          (text) => provider.embed(text)
        );
      } catch (error) {
        console.warn("[seo] near-duplicate check skipped:", (error as Error).message);
      }
    }

    const focusRows = await prisma.pageSEO.findMany({ where: { websiteId, focusKeyword: { not: null } }, select: { url: true, focusKeyword: true } });
    const focusKeywords = new Map(focusRows.map((r) => [r.url, r.focusKeyword!]));
    const home = pages.find((p) => { try { return new URL(p.url).pathname === "/" && !new URL(p.url).search; } catch { return false; } }) ?? pages[0] ?? null;

    const issues: IssueRecord[] = runRules({ site, pages, loaded, indexable: loaded.filter((p) => p.indexable), lighthouse, nearDuplicates, focusKeywords, homepage: home });
    const scores = computeScores(issues, loaded.length);

    await persistPages(websiteId, auditRunId, pages, site);
    if (issues.length) {
      await prisma.auditIssue.createMany({
        data: issues.map((i) => ({
          auditRunId, ruleId: i.ruleId, category: i.category, severity: i.severity, effort: i.effort, pageUrl: i.pageUrl, message: i.message, fixSuggestion: i.fixSuggestion,
          ...(i.details ? { details: json(i.details) } : {}),
        })),
      });
    }

    // What changed since last time is the most useful sentence in a recurring audit.
    const previous = await prisma.auditRun.findFirst({ where: { websiteId, status: "COMPLETED", id: { not: auditRunId } }, orderBy: { startedAt: "desc" }, select: { id: true, healthScore: true } });
    const previousIssues = previous ? await prisma.auditIssue.findMany({ where: { auditRunId: previous.id }, select: { ruleId: true, pageUrl: true } }) : null;
    const diff = diffAudits(issues, previousIssues, { current: scores.overall, previous: previous?.healthScore ?? null });

    const summary = {
      ...diff,
      pagesCrawled: pages.length,
      pagesLoaded: loaded.length,
      crawlTruncated: site.crawlTruncated,
      critical: issues.filter((i) => i.severity === "CRITICAL").length,
    };

    await prisma.auditRun.update({
      where: { id: auditRunId },
      data: {
        status: "COMPLETED",
        healthScore: scores.overall,
        categoryScores: json(scores.groups),
        summary: json(summary),
        siteSignals: json({ ...site, lighthouse }),
        completedAt: new Date(),
      },
    });

    if (website.webhookUrl) {
      const top = groupIssues(issues).slice(0, 5).map((g) => ({ rule: g.ruleId, title: ruleMeta(g.ruleId)?.title ?? g.ruleId, severity: g.severity, count: g.count }));
      await notifyWebhook(website.webhookUrl, {
        event: "seo.audit.completed",
        text: `SEO audit for ${origin}: health ${scores.overall}/100${diff.scoreDelta !== null ? ` (${diff.scoreDelta >= 0 ? "+" : ""}${diff.scoreDelta})` : ""} — ${diff.newIssues} new, ${diff.fixedIssues} fixed, ${summary.critical} critical.`,
        website: origin,
        auditId: auditRunId,
        healthScore: scores.overall,
        ...summary,
        topIssues: top,
        link: `${process.env.NEXTAUTH_URL ?? ""}/seo`,
      });
    }

    return { healthScore: scores.overall, issueCount: issues.length };
  } catch (error) {
    const message =
      error instanceof CrawlFailedError || error instanceof InvalidSiteError
        ? error.message
        : "The audit stopped unexpectedly. Try again in a moment.";
    if (!(error instanceof CrawlFailedError || error instanceof InvalidSiteError)) console.error("[seo] audit failed:", error);
    await prisma.auditRun.update({ where: { id: auditRunId }, data: { status: "FAILED", error: message, completedAt: new Date() } });
    return null;
  }
}
