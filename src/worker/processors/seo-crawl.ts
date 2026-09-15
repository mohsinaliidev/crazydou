import type { Job } from "bullmq";
import { prisma } from "@/lib/prisma";
import { crawlWebsite } from "@/lib/seo/crawler";
import { getSeoAuditQueue, type SeoCrawlJob } from "@/lib/queue/queues";

export async function processSeoCrawl(job: Job<SeoCrawlJob>) {
  const { websiteId, auditRunId } = job.data;

  const website = await prisma.website.findUnique({ where: { id: websiteId } });
  if (!website) return;

  await prisma.auditRun.update({ where: { id: auditRunId }, data: { status: "RUNNING" } });

  const { pages, externalLinks } = await crawlWebsite(website.domainUrl);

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

  await getSeoAuditQueue().add("audit", { auditRunId });
}
