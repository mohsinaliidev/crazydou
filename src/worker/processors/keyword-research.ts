import type { Job } from "bullmq";
import { prisma } from "@/lib/prisma";
import { expandKeywords, classifyIntent } from "@/lib/seo/keywords";
import type { KeywordResearchJob } from "@/lib/queue/queues";

export async function processKeywordResearch(job: Job<KeywordResearchJob>) {
  const { websiteId, seedKeyword } = job.data;

  const expanded = await expandKeywords(seedKeyword);

  for (const keyword of expanded) {
    await prisma.keyword.upsert({
      where: { websiteId_term: { websiteId, term: keyword.term } },
      create: {
        websiteId,
        term: keyword.term,
        source: keyword.source,
        intent: classifyIntent(keyword.term),
      },
      update: {},
    });
  }
}
