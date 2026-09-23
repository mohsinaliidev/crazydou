import type { Job } from "bullmq";
import { prisma } from "@/lib/prisma";
import type { ReportGeneratorJob } from "@/lib/queue/queues";

export async function processReportGenerator(job: Job<ReportGeneratorJob>) {
  const { userId, type, scope } = job.data;

  const summary =
    type === "SOCIAL"
      ? await buildSocialSummary(userId)
      : await buildSeoSummary(userId, scope);

  await prisma.report.create({
    data: { userId, type, scope, summaryJson: summary },
  });
}

async function buildSocialSummary(userId: string) {
  const [contentCount, publishedCount] = await Promise.all([
    prisma.content.count({ where: { userId } }),
    prisma.content.count({ where: { userId, status: "PUBLISHED" } }),
  ]);
  return { contentCount, publishedCount };
}

async function buildSeoSummary(userId: string, websiteId?: string) {
  const latestAudit = await prisma.auditRun.findFirst({
    where: { website: { userId, ...(websiteId ? { id: websiteId } : {}) } },
    orderBy: { startedAt: "desc" },
  });
  return { healthScore: latestAudit?.healthScore ?? null };
}
