import type { Job } from "bullmq";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { crawlWebsite } from "@/lib/seo/crawler";
import { fleschReadingEase, buildEeatChecklist, computeContentScore } from "@/lib/seo/onpage";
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
      h1Count: page.h1Count,
      wordCount: page.wordCount,
      canonicalUrl: page.canonicalUrl,
      indexable: page.indexable,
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
      h1Count: page.h1Count,
    });
    const contentScore = computeContentScore({ readabilityScore, eeat, wordCount: page.wordCount });

    await prisma.pageSEO.upsert({
      where: { websiteId_url: { websiteId, url: page.url } },
      create: {
        websiteId,
        url: page.url,
        headings: { h1Count: page.h1Count },
        wordCount: page.wordCount,
        readabilityScore,
        eeatChecklist: eeat as unknown as Prisma.InputJsonValue,
        contentScore,
      },
      update: {
        headings: { h1Count: page.h1Count },
        wordCount: page.wordCount,
        readabilityScore,
        eeatChecklist: eeat as unknown as Prisma.InputJsonValue,
        contentScore,
      },
    });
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
        checkType: "MOBILE",
        metricName: "viewport-meta-coverage",
        value: `${viewportCoverage}/${pages.length}`,
        target: `${pages.length}/${pages.length}`,
        passed: pages.length > 0 && viewportCoverage === pages.length,
      },
    ],
  });

  await getSeoAuditQueue().add("audit", { auditRunId });
}
