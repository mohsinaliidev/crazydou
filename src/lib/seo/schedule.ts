import type { AuditFrequency } from "@prisma/client";
import { getSeoCrawlQueue } from "@/lib/queue/queues";

const DAY = 24 * 60 * 60 * 1000;
const EVERY: Record<Exclude<AuditFrequency, "OFF">, number> = { DAILY: DAY, WEEKLY: 7 * DAY, MONTHLY: 30 * DAY };

const schedulerId = (websiteId: string) => `seo-audit:${websiteId}`;

/** Makes the BullMQ schedule match the site's setting. Safe to call repeatedly. */
export async function syncAuditSchedule(websiteId: string, frequency: AuditFrequency) {
  const queue = getSeoCrawlQueue();
  if (frequency === "OFF") {
    await queue.removeJobScheduler(schedulerId(websiteId));
    return;
  }
  await queue.upsertJobScheduler(
    schedulerId(websiteId),
    { every: EVERY[frequency] },
    { name: "crawl", data: { websiteId, trigger: "SCHEDULED" }, opts: { removeOnComplete: 20, removeOnFail: 20 } }
  );
}
