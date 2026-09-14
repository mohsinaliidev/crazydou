import type { Job } from "bullmq";
import { prisma } from "@/lib/prisma";
import { getSeoAuditQueue, type SeoCrawlJob } from "@/lib/queue/queues";

/**
 * Phase 1: replace this body with a Playwright crawl of the website,
 * writing one PageCrawl row per discovered URL. Kept as a stub so the
 * queue, job data shape, and downstream seo-audit trigger are all real
 * before the crawler itself exists.
 */
export async function processSeoCrawl(job: Job<SeoCrawlJob>) {
  const { websiteId, auditRunId } = job.data;

  const website = await prisma.website.findUnique({ where: { id: websiteId } });
  if (!website) return;

  await prisma.auditRun.update({ where: { id: auditRunId }, data: { status: "RUNNING" } });

  await prisma.pageCrawl.create({
    data: {
      auditRunId,
      url: website.domainUrl,
      statusCode: null,
      indexable: true,
      crawlDepth: 0,
    },
  });

  await getSeoAuditQueue().add("audit", { auditRunId });
}
