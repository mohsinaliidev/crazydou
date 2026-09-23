import type { Job } from "bullmq";
import { prisma } from "@/lib/prisma";
import type { PublishSchedulerJob } from "@/lib/queue/queues";

/**
 * Phase 1: replace with real Meta/LinkedIn/TikTok publish calls once
 * developer apps are registered and SocialAccount tokens are live.
 */
export async function processPublishScheduler(job: Job<PublishSchedulerJob>) {
  const { contentId } = job.data;

  await prisma.content.update({
    where: { id: contentId },
    data: { status: "PUBLISHED", publishedAt: new Date() },
  });
}
