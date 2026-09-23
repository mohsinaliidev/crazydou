import "dotenv/config";
import { Worker } from "bullmq";
import { redisConnection } from "@/lib/queue/connection";
import { QUEUE_NAMES } from "@/lib/queue/queues";
import { processContentGeneration } from "./processors/content-generation";
import { processSeoCrawl } from "./processors/seo-crawl";
import { processSeoAudit } from "./processors/seo-audit";
import { processKeywordResearch } from "./processors/keyword-research";
import { processPublishScheduler } from "./processors/publish-scheduler";
import { processAnalyticsCollector } from "./processors/analytics-collector";
import { processReportGenerator } from "./processors/report-generator";

const workers = [
  new Worker(QUEUE_NAMES.CONTENT_GENERATION, processContentGeneration, {
    connection: redisConnection,
  }),
  new Worker(QUEUE_NAMES.SEO_CRAWL, processSeoCrawl, { connection: redisConnection }),
  new Worker(QUEUE_NAMES.SEO_AUDIT, processSeoAudit, { connection: redisConnection }),
  new Worker(QUEUE_NAMES.KEYWORD_RESEARCH, processKeywordResearch, {
    connection: redisConnection,
  }),
  new Worker(QUEUE_NAMES.PUBLISH_SCHEDULER, processPublishScheduler, {
    connection: redisConnection,
  }),
  new Worker(QUEUE_NAMES.ANALYTICS_COLLECTOR, processAnalyticsCollector, {
    connection: redisConnection,
  }),
  new Worker(QUEUE_NAMES.REPORT_GENERATOR, processReportGenerator, {
    connection: redisConnection,
  }),
];

for (const worker of workers) {
  worker.on("completed", (job) => {
    console.log(`[worker] ${job.queueName} job ${job.id} completed`);
  });
  worker.on("failed", (job, err) => {
    console.error(`[worker] ${job?.queueName} job ${job?.id} failed:`, err.message);
  });
}

console.log(`[worker] listening on ${workers.length} queues`);

async function shutdown() {
  console.log("[worker] shutting down...");
  await Promise.all(workers.map((w) => w.close()));
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
