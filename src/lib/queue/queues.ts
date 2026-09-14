import { Queue } from "bullmq";
import { redisConnection } from "./connection";

export const QUEUE_NAMES = {
  CONTENT_GENERATION: "content-generation",
  SEO_CRAWL: "seo-crawl",
  SEO_AUDIT: "seo-audit",
  KEYWORD_RESEARCH: "keyword-research",
  PUBLISH_SCHEDULER: "publish-scheduler",
  ANALYTICS_COLLECTOR: "analytics-collector",
  REPORT_GENERATOR: "report-generator",
} as const;

export type QueueName = (typeof QUEUE_NAMES)[keyof typeof QUEUE_NAMES];

export interface ContentGenerationJob {
  contentId: string;
}

export interface SeoCrawlJob {
  websiteId: string;
  auditRunId: string;
}

export interface SeoAuditJob {
  auditRunId: string;
}

export interface KeywordResearchJob {
  websiteId: string;
  seedKeyword: string;
}

export interface PublishSchedulerJob {
  contentId: string;
}

export interface AnalyticsCollectorJob {
  socialAccountId: string;
}

export interface ReportGeneratorJob {
  userId: string;
  type: "SOCIAL" | "SEO";
  scope?: string;
}

// Queues connect to Redis as soon as they're constructed. Building them
// lazily (rather than as module-level singletons) keeps `next build` and
// route module evaluation from opening Redis connections it doesn't need —
// a queue is only ever constructed the first time a route or worker
// actually calls its getter.
const queueCache = new Map<QueueName, Queue>();

function getQueue<T extends object>(name: QueueName): Queue<T> {
  let queue = queueCache.get(name);
  if (!queue) {
    queue = new Queue<T>(name, { connection: redisConnection });
    queueCache.set(name, queue);
  }
  return queue as Queue<T>;
}

export const getContentGenerationQueue = () =>
  getQueue<ContentGenerationJob>(QUEUE_NAMES.CONTENT_GENERATION);
export const getSeoCrawlQueue = () => getQueue<SeoCrawlJob>(QUEUE_NAMES.SEO_CRAWL);
export const getSeoAuditQueue = () => getQueue<SeoAuditJob>(QUEUE_NAMES.SEO_AUDIT);
export const getKeywordResearchQueue = () =>
  getQueue<KeywordResearchJob>(QUEUE_NAMES.KEYWORD_RESEARCH);
export const getPublishSchedulerQueue = () =>
  getQueue<PublishSchedulerJob>(QUEUE_NAMES.PUBLISH_SCHEDULER);
export const getAnalyticsCollectorQueue = () =>
  getQueue<AnalyticsCollectorJob>(QUEUE_NAMES.ANALYTICS_COLLECTOR);
export const getReportGeneratorQueue = () =>
  getQueue<ReportGeneratorJob>(QUEUE_NAMES.REPORT_GENERATOR);
