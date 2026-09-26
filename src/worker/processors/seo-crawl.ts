import type { Job } from "bullmq";
import { prisma } from "@/lib/prisma";
import { runAudit } from "@/lib/seo/audit";
import type { SeoCrawlJob } from "@/lib/queue/queues";

/**
 * One job does the whole audit (crawl → analysis → score). Scheduled audits
 * arrive without a run id — the run is created here so a schedule can never
 * pile up rows for audits that never started.
 */
export async function processSeoCrawl(job: Job<SeoCrawlJob>) {
  const { websiteId, trigger = "MANUAL" } = job.data;
  let auditRunId = job.data.auditRunId;

  const website = await prisma.website.findUnique({ where: { id: websiteId }, select: { id: true } });
  if (!website) return; // site was deleted after the job was queued

  if (!auditRunId) {
    const run = await prisma.auditRun.create({ data: { websiteId, status: "PENDING", trigger } });
    auditRunId = run.id;
  }

  await runAudit({ websiteId, auditRunId });
}
