-- CreateEnum
CREATE TYPE "AuditFrequency" AS ENUM ('OFF', 'DAILY', 'WEEKLY', 'MONTHLY');

-- CreateEnum
CREATE TYPE "AuditTrigger" AS ENUM ('MANUAL', 'SCHEDULED', 'AUTOPILOT');

-- CreateEnum
CREATE TYPE "IssueStatus" AS ENUM ('OPEN', 'FIXED', 'IGNORED');

-- CreateEnum
CREATE TYPE "SeoRunStatus" AS ENUM ('PENDING', 'RUNNING', 'COMPLETED', 'FAILED');

-- AlterTable
ALTER TABLE "Website" ADD COLUMN     "auditFrequency" "AuditFrequency" NOT NULL DEFAULT 'OFF',
ADD COLUMN     "maxPages" INTEGER NOT NULL DEFAULT 50,
ADD COLUMN     "primaryKeyword" TEXT,
ADD COLUMN     "webhookUrl" TEXT;

-- AlterTable
ALTER TABLE "AuditRun" ADD COLUMN     "categoryScores" JSONB,
ADD COLUMN     "error" TEXT,
ADD COLUMN     "siteSignals" JSONB,
ADD COLUMN     "summary" JSONB,
ADD COLUMN     "trigger" "AuditTrigger" NOT NULL DEFAULT 'MANUAL';

-- AlterTable
ALTER TABLE "PageCrawl" ADD COLUMN     "contentHash" TEXT,
ADD COLUMN     "responseMs" INTEGER,
ADD COLUMN     "signals" JSONB;

-- AlterTable
ALTER TABLE "AuditIssue" ADD COLUMN     "details" JSONB,
ADD COLUMN     "effort" TEXT,
ADD COLUMN     "ruleId" TEXT;

-- CreateTable
CREATE TABLE "IssueState" (
    "id" TEXT NOT NULL,
    "websiteId" TEXT NOT NULL,
    "ruleId" TEXT NOT NULL,
    "pageUrl" TEXT NOT NULL DEFAULT '',
    "status" "IssueStatus" NOT NULL DEFAULT 'OPEN',
    "note" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "IssueState_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SeoRun" (
    "id" TEXT NOT NULL,
    "websiteId" TEXT NOT NULL,
    "primaryKeyword" TEXT NOT NULL,
    "status" "SeoRunStatus" NOT NULL DEFAULT 'PENDING',
    "steps" JSONB NOT NULL,
    "plan" JSONB,
    "auditRunId" TEXT,
    "error" TEXT,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),

    CONSTRAINT "SeoRun_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "IssueState_websiteId_idx" ON "IssueState"("websiteId");

-- CreateIndex
CREATE UNIQUE INDEX "IssueState_websiteId_ruleId_pageUrl_key" ON "IssueState"("websiteId", "ruleId", "pageUrl");

-- CreateIndex
CREATE INDEX "SeoRun_websiteId_startedAt_idx" ON "SeoRun"("websiteId", "startedAt");

-- CreateIndex
CREATE INDEX "AuditIssue_auditRunId_ruleId_idx" ON "AuditIssue"("auditRunId", "ruleId");

-- AddForeignKey
ALTER TABLE "IssueState" ADD CONSTRAINT "IssueState_websiteId_fkey" FOREIGN KEY ("websiteId") REFERENCES "Website"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SeoRun" ADD CONSTRAINT "SeoRun_websiteId_fkey" FOREIGN KEY ("websiteId") REFERENCES "Website"("id") ON DELETE CASCADE ON UPDATE CASCADE;

