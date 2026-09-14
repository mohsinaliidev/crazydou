import type { Job } from "bullmq";
import { prisma } from "@/lib/prisma";
import type { SeoAuditJob } from "@/lib/queue/queues";

/**
 * Phase 1: replace with real checks (self-hosted Lighthouse for Core Web
 * Vitals, robots.txt/sitemap validation, heading/meta audits, etc. — see
 * the SEO module table in the blueprint). For now, closes the audit run
 * so the pipeline (crawl -> audit -> report) is exercisable end to end.
 */
export async function processSeoAudit(job: Job<SeoAuditJob>) {
  const { auditRunId } = job.data;

  const pageCount = await prisma.pageCrawl.count({ where: { auditRunId } });

  await prisma.auditRun.update({
    where: { id: auditRunId },
    data: {
      status: "COMPLETED",
      healthScore: pageCount > 0 ? 50 : null,
      completedAt: new Date(),
    },
  });
}
