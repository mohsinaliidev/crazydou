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

function createQueue<T extends object>(name: QueueName) {
  return new Queue<T>(name, { connection: redisConnection });
}

export const contentGenerationQueue = createQueue<ContentGenerationJob>(
  QUEUE_NAMES.CONTENT_GENERATION
);
export const seoCrawlQueue = createQueue<SeoCrawlJob>(QUEUE_NAMES.SEO_CRAWL);
export const seoAuditQueue = createQueue<SeoAuditJob>(QUEUE_NAMES.SEO_AUDIT);
export const keywordResearchQueue = createQueue<KeywordResearchJob>(
  QUEUE_NAMES.KEYWORD_RESEARCH
);
export const publishSchedulerQueue = createQueue<PublishSchedulerJob>(
  QUEUE_NAMES.PUBLISH_SCHEDULER
);
export const analyticsCollectorQueue = createQueue<AnalyticsCollectorJob>(
  QUEUE_NAMES.ANALYTICS_COLLECTOR
);
export const reportGeneratorQueue = createQueue<ReportGeneratorJob>(
  QUEUE_NAMES.REPORT_GENERATOR
);
