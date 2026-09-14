import type { Job } from "bullmq";
import { prisma } from "@/lib/prisma";
import type { KeywordResearchJob } from "@/lib/queue/queues";

/**
 * Phase 1: replace with the free/open keyword estimator described in the
 * blueprint (Google Autocomplete + "People Also Ask" + Trends scraping).
 * Stubbed here so the queue and the Keyword upsert path are real.
 */
export async function processKeywordResearch(job: Job<KeywordResearchJob>) {
  const { websiteId, seedKeyword } = job.data;

  await prisma.keyword.upsert({
    where: { websiteId_term: { websiteId, term: seedKeyword } },
    create: { websiteId, term: seedKeyword, source: "PRIMARY" },
    update: {},
  });
}
