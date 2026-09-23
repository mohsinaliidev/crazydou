import type { Job } from "bullmq";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { crawlWebsite } from "@/lib/seo/crawler";
import {
  fleschReadingEase,
  buildEeatChecklist,
  computeContentScore,
  computeKeywordDensity,
} from "@/lib/seo/onpage";
import { findDuplicateContent } from "@/lib/seo/technical";
import { runLighthouseAudit, CORE_WEB_VITALS_TARGETS } from "@/lib/seo/lighthouse";
import { getAITextProvider } from "@/lib/ai";
import { getSeoAuditQueue, type SeoCrawlJob } from "@/lib/queue/queues";

export async function processSeoCrawl(job: Job<SeoCrawlJob>) {
  const { websiteId, auditRunId } = job.data;

  const website = await prisma.website.findUnique({ where: { id: websiteId } });
  if (!website) return;

  await prisma.auditRun.update({ where: { id: auditRunId }, data: { status: "RUNNING" } });

  const { pages, externalLinks, technical } = await crawlWebsite(website.domainUrl);

  await prisma.pageCrawl.createMany({
    data: pages.map((page) => ({
      auditRunId,
      url: page.url,
      statusCode: page.statusCode,
      title: page.title,
      metaDescription: page.metaDescription,
      h1Count: page.headings.h1,
      h2Count: page.headings.h2,
      h3Count: page.headings.h3,
      h4Count: page.headings.h4,
      h5Count: page.headings.h5,
      h6Count: page.headings.h6,
      wordCount: page.wordCount,
      canonicalUrl: page.canonicalUrl,
      indexable: page.indexable,
      lastModified: page.lastModified ? new Date(page.lastModified) : null,
      crawlDepth: page.crawlDepth,
    })),
  });

  // Replace, rather than append, so re-running an audit doesn't accumulate
  // stale links from earlier crawls of the same website.
  await prisma.linkRecord.deleteMany({ where: { websiteId } });
  const internalLinks = pages.flatMap((page) =>
    page.links
      .filter((link) => link.type === "INTERNAL")
      .map((link) => ({
        websiteId,
        sourceUrl: page.url,
        targetUrl: link.targetUrl,
        anchorText: link.anchorText,
        type: "INTERNAL" as const,
        relAttributes: link.relAttributes,
        status: link.status,
      }))
  );
  const externalLinkRecords = externalLinks.map((link) => ({
    websiteId,
    sourceUrl: website.domainUrl,
    targetUrl: link.targetUrl,
    anchorText: link.anchorText,
    type: "EXTERNAL" as const,
    relAttributes: link.relAttributes,
    status: link.status,
    toxic: false,
  }));
  await prisma.linkRecord.createMany({ data: [...internalLinks, ...externalLinkRecords] });

  // On-page scoring: one PageSEO row per crawled page, keyed on (websiteId, url).
  for (const page of pages) {
    if (page.statusCode === null || page.statusCode >= 400) continue;

    const readabilityScore = fleschReadingEase(page.bodyText);
    const externalLinkCount = page.links.filter((l) => l.type === "EXTERNAL").length;
    const eeat = buildEeatChecklist({
      url: page.url,
      externalLinkCount,
      wordCount: page.wordCount,
      h1Count: page.headings.h1,
    });
    const contentScore = computeContentScore({ readabilityScore, eeat, wordCount: page.wordCount });

    const existing = await prisma.pageSEO.findUnique({
      where: { websiteId_url: { websiteId, url: page.url } },
      select: { id: true, focusKeyword: true },
    });
    const keywordDensity = existing?.focusKeyword
      ? computeKeywordDensity(page.bodyText, existing.focusKeyword)
      : null;

    const pageSeo = await prisma.pageSEO.upsert({
      where: { websiteId_url: { websiteId, url: page.url } },
      create: {
        websiteId,
        url: page.url,
        headings: page.headings as unknown as Prisma.InputJsonValue,
        wordCount: page.wordCount,
        readabilityScore,
        keywordDensity,
        eeatChecklist: eeat as unknown as Prisma.InputJsonValue,
        contentScore,
      },
      update: {
        headings: page.headings as unknown as Prisma.InputJsonValue,
        wordCount: page.wordCount,
        readabilityScore,
        keywordDensity,
        eeatChecklist: eeat as unknown as Prisma.InputJsonValue,
        contentScore,
      },
    });

    // Replace this page's image inventory with what was just crawled.
    await prisma.imageAsset.deleteMany({ where: { pageId: pageSeo.id } });
    if (page.images.length > 0) {
      await prisma.imageAsset.createMany({
        data: page.images.map((image) => ({
          pageId: pageSeo.id,
          originalUrl: image.src,
          altText: image.alt,
          altTextStatus: image.alt === null ? "MISSING" : "REVIEWED",
          fileName: image.src.split("/").pop(),
          hasLazyLoading: image.hasLazyLoading,
        })),
      });
    }
  }

  const viewportCoverage = pages.filter((p) => p.hasViewportMeta).length;
  await prisma.technicalCheck.createMany({
    data: [
      {
        auditRunId,
        checkType: "SECURITY",
        metricName: "https",
        value: technical.usesHttps ? "https" : "http",
        target: "https",
        passed: technical.usesHttps,
      },
      {
        auditRunId,
        checkType: "SECURITY",
        metricName: "http-to-https-redirect",
        value: technical.httpRedirectsToHttps === null ? "unknown" : String(technical.httpRedirectsToHttps),
        target: "true",
        passed: technical.httpRedirectsToHttps ?? true,
      },
      {
        auditRunId,
        checkType: "SECURITY",
        metricName: "strict-transport-security-header",
        value: String(technical.homepageSecurityHeaders.strictTransportSecurity),
        target: "true",
        passed: technical.homepageSecurityHeaders.strictTransportSecurity,
      },
      {
        auditRunId,
        checkType: "SECURITY",
        metricName: "x-content-type-options-header",
        value: String(technical.homepageSecurityHeaders.xContentTypeOptions),
        target: "true",
        passed: technical.homepageSecurityHeaders.xContentTypeOptions,
      },
      {
        auditRunId,
        checkType: "CRAWLABILITY",
        metricName: "sitemap.xml",
        value: technical.hasSitemap ? "found" : "not found",
        target: "found",
        passed: technical.hasSitemap,
      },
      {
        auditRunId,
        checkType: "CRAWLABILITY",
        metricName: "www-canonicalization",
        value: technical.wwwCanonicalized === null ? "unknown" : String(technical.wwwCanonicalized),
        target: "true",
        passed: technical.wwwCanonicalized ?? true,
      },
      {
        auditRunId,
        checkType: "MOBILE",
        metricName: "viewport-meta-coverage",
        value: `${viewportCoverage}/${pages.length}`,
        target: `${pages.length}/${pages.length}`,
        passed: pages.length > 0 && viewportCoverage === pages.length,
      },
    ],
  });

  const lighthouse = await runLighthouseAudit(website.domainUrl);
  if (lighthouse) {
    await prisma.technicalCheck.createMany({
      data: [
        {
          auditRunId,
          checkType: "CORE_WEB_VITALS",
          metricName: "largest-contentful-paint",
          value: `${Math.round(lighthouse.coreWebVitals.lcpMs ?? 0)}ms`,
          target: `<${CORE_WEB_VITALS_TARGETS.lcpMs}ms`,
          passed: (lighthouse.coreWebVitals.lcpMs ?? Infinity) < CORE_WEB_VITALS_TARGETS.lcpMs,
        },
        {
          auditRunId,
          checkType: "CORE_WEB_VITALS",
          metricName: "cumulative-layout-shift",
          value: String(lighthouse.coreWebVitals.clsScore ?? "unknown"),
          target: `<${CORE_WEB_VITALS_TARGETS.clsScore}`,
          passed: (lighthouse.coreWebVitals.clsScore ?? Infinity) < CORE_WEB_VITALS_TARGETS.clsScore,
        },
        {
          auditRunId,
          checkType: "CORE_WEB_VITALS",
          // Total Blocking Time — Lighthouse's lab-data proxy for INP; a
          // real per-visitor INP measurement needs field data we don't
          // collect (that requires a real-user-monitoring script on the
          // target site, which isn't ours to install).
          metricName: "total-blocking-time",
          value: `${Math.round(lighthouse.coreWebVitals.tbtMs ?? 0)}ms`,
          target: `<${CORE_WEB_VITALS_TARGETS.tbtMs}ms`,
          passed: (lighthouse.coreWebVitals.tbtMs ?? Infinity) < CORE_WEB_VITALS_TARGETS.tbtMs,
        },
        {
          auditRunId,
          checkType: "MOBILE",
          metricName: "tap-target-sizing",
          value: String(lighthouse.mobileFriendliness.tapTargetsPassed),
          target: "true",
          passed: lighthouse.mobileFriendliness.tapTargetsPassed,
        },
        {
          auditRunId,
          checkType: "MOBILE",
          metricName: "mobile-font-size",
          value: String(lighthouse.mobileFriendliness.fontSizePassed),
          target: "true",
          passed: lighthouse.mobileFriendliness.fontSizePassed,
        },
      ],
    });
  }

  const healthyPages = pages.filter((p) => p.statusCode !== null && p.statusCode < 400);
  const duplicates = await findDuplicateContent(
    healthyPages.map((p) => ({ url: p.url, bodyText: p.bodyText })),
    (text) => getAITextProvider().embed(text)
  );
  if (duplicates.length > 0) {
    await prisma.technicalCheck.createMany({
      data: duplicates.map((pair) => ({
        auditRunId,
        checkType: "DUPLICATE_CONTENT",
        metricName: "near-duplicate pages",
        value: `${pair.urlA} ~ ${pair.urlB} (${pair.similarity.toFixed(2)})`,
        target: "< 0.95 similarity",
        passed: false,
      })),
    });
  }

  await getSeoAuditQueue().add("audit", { auditRunId });
}
