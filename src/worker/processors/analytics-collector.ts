import type { Job } from "bullmq";
import { prisma } from "@/lib/prisma";
import type { AnalyticsCollectorJob } from "@/lib/queue/queues";

/**
 * Phase 1: replace with real Meta/LinkedIn/TikTok insights API polling.
 */
export async function processAnalyticsCollector(job: Job<AnalyticsCollectorJob>) {
  const { socialAccountId } = job.data;

  const content = await prisma.content.findMany({
    where: { socialAccountId, status: "PUBLISHED" },
    select: { id: true },
  });

  await prisma.analytics.createMany({
    data: content.map((c) => ({ contentId: c.id })),
  });
}
