import { Router } from "express";
import { z } from "zod";
import type { Prisma } from "@prisma/client";
import { prisma } from "../../database/prisma.js";
import { createCrudRouter } from "../common/crud-router.js";
import { asyncHandler } from "../../common/async-handler.js";

export const socialRouter = Router();
socialRouter.use("/accounts", createCrudRouter({
  prisma,
  model: "socialAccount",
  organizationScoped: true,
  createSchema: z.object({
    platform: z.enum(["FACEBOOK", "INSTAGRAM", "LINKEDIN", "X", "TIKTOK", "YOUTUBE", "PINTEREST"]),
    username: z.string(),
    accountLabel: z.string(),
    analytics: z.record(z.string(), z.unknown()).default({}),
  }),
  updateSchema: z.object({
    username: z.string().optional(),
    accountLabel: z.string().optional(),
    status: z.string().optional(),
    analytics: z.record(z.string(), z.unknown()).optional(),
  }),
}));
socialRouter.use("/posts", createCrudRouter({
  prisma,
  model: "post",
  organizationScoped: true,
  createSchema: z.object({
    socialAccountId: z.string().optional(),
    title: z.string(),
    caption: z.string(),
    hashtags: z.array(z.string()).default([]),
    mediaUrls: z.array(z.string()).default([]),
    status: z.enum(["DRAFT", "REVIEW", "APPROVED", "SCHEDULED", "PUBLISHED"]).default("DRAFT"),
    publishedAt: z.coerce.date().optional(),
  }),
  updateSchema: z.object({
    title: z.string().optional(),
    caption: z.string().optional(),
    hashtags: z.array(z.string()).optional(),
    mediaUrls: z.array(z.string()).optional(),
    status: z.enum(["DRAFT", "REVIEW", "APPROVED", "SCHEDULED", "PUBLISHED"]).optional(),
    publishedAt: z.coerce.date().optional(),
  }),
}));
socialRouter.get("/analytics", asyncHandler(async (req, res) => {
  const accounts = await prisma.socialAccount.findMany({ where: { organizationId: req.auth!.organizationId }, include: { metrics: true } });
  res.json({ accounts, totals: { reach: accounts.reduce((sum, account) => sum + Number((account.analytics as { reach?: number }).reach ?? 0), 0) } });
}));

export const seoRouter = Router();
seoRouter.use("/projects", createCrudRouter({
  prisma,
  model: "sEOProject",
  organizationScoped: true,
  include: { audits: true, keywords: true, clusters: true, reports: true, backlinks: true },
  createSchema: z.object({ name: z.string(), website: z.string().url(), settings: z.record(z.string(), z.unknown()).default({}) }),
  updateSchema: z.object({ name: z.string().optional(), website: z.string().url().optional(), settings: z.record(z.string(), z.unknown()).optional() }),
}));
seoRouter.post("/projects/:id/audits", asyncHandler(async (req, res) => {
  const audit = await prisma.websiteAudit.create({
    data: {
      seoProjectId: String(req.params.id),
      status: "completed",
      score: 82,
      findings: [
        { type: "technical", severity: "medium", message: "Add canonical URLs to filtered views" },
        { type: "content", severity: "low", message: "Expand internal linking around primary clusters" },
      ],
    },
  });
  res.status(201).json(audit);
}));
seoRouter.post("/projects/:id/keywords", asyncHandler(async (req, res) => {
  const body = z.object({ phrase: z.string(), volume: z.number().default(0), difficulty: z.number().default(0), intent: z.string().default("informational") }).parse(req.body);
  res.status(201).json(await prisma.keyword.create({ data: { ...body, seoProjectId: String(req.params.id) } }));
}));
seoRouter.post("/projects/:id/reports", asyncHandler(async (req, res) => {
  const body = z.object({ name: z.string(), data: z.record(z.string(), z.unknown()).default({}) }).parse(req.body);
  res.status(201).json(await prisma.sEOReport.create({
    data: { ...body, data: body.data as Prisma.InputJsonValue, seoProjectId: String(req.params.id), status: "ready" },
  }));
}));

export const competitorsRouter = createCrudRouter({
  prisma,
  model: "competitor",
  organizationScoped: true,
  include: { reports: true, metrics: true },
  createSchema: z.object({ name: z.string(), website: z.string().url(), metadata: z.record(z.string(), z.unknown()).default({}) }),
  updateSchema: z.object({ name: z.string().optional(), website: z.string().url().optional(), metadata: z.record(z.string(), z.unknown()).optional() }),
});

export const adsRouter = Router();
adsRouter.use("/accounts", createCrudRouter({
  prisma,
  model: "adAccount",
  organizationScoped: true,
  include: { campaigns: { include: { metrics: true } } },
  createSchema: z.object({ platform: z.string(), accountName: z.string(), credentialRef: z.string().optional() }),
  updateSchema: z.object({ platform: z.string().optional(), accountName: z.string().optional(), credentialRef: z.string().optional() }),
}));
adsRouter.use("/campaigns", createCrudRouter({
  prisma,
  model: "campaign",
  include: { metrics: true },
  createSchema: z.object({ adAccountId: z.string(), name: z.string(), status: z.string().default("active"), budgetCents: z.number().default(0), metadata: z.record(z.string(), z.unknown()).default({}) }),
  updateSchema: z.object({ name: z.string().optional(), status: z.string().optional(), budgetCents: z.number().optional(), metadata: z.record(z.string(), z.unknown()).optional() }),
}));
adsRouter.get("/recommendations", (_req, res) => {
  res.json([{ id: "rec-budget-shift", title: "Shift 12% budget to highest-converting creative", confidence: 0.78 }]);
});

export const calendarsRouter = Router();
calendarsRouter.use("/", createCrudRouter({
  prisma,
  model: "contentCalendar",
  organizationScoped: true,
  include: { items: true },
  createSchema: z.object({ name: z.string(), timezone: z.string().default("UTC") }),
  updateSchema: z.object({ name: z.string().optional(), timezone: z.string().optional() }),
}));
calendarsRouter.post("/:id/items", asyncHandler(async (req, res) => {
  const body = z.object({
    title: z.string(),
    type: z.enum(["IMAGE", "VIDEO", "BLOG", "ADVERTISEMENT", "STORY", "DOCUMENT"]),
    platform: z.enum(["FACEBOOK", "INSTAGRAM", "LINKEDIN", "X", "TIKTOK", "YOUTUBE", "PINTEREST"]),
    date: z.coerce.date(),
    status: z.enum(["DRAFT", "REVIEW", "APPROVED", "SCHEDULED", "PUBLISHED"]).default("DRAFT"),
    caption: z.string().default(""),
    hashtags: z.array(z.string()).default([]),
  }).parse(req.body);
  res.status(201).json(await prisma.contentItem.create({ data: { ...body, calendarId: String(req.params.id) } }));
}));

export const analyticsRouter = Router();
analyticsRouter.get("/", asyncHandler(async (req, res) => {
  const organizationId = req.auth!.organizationId;
  const [executions, generations, apiCalls] = await Promise.all([
    prisma.workflowExecution.count({ where: { workflow: { organizationId } } }),
    prisma.generationRequest.count({ where: { user: { memberships: { some: { organizationId } } } } }),
    prisma.usageEvent.count({ where: { organizationId, type: "api_call" } }),
  ]);
  res.json({ executions, generations, apiCalls });
}));

export const billingRouter = Router();
billingRouter.get("/subscription", asyncHandler(async (req, res) => {
  const subscription = await prisma.subscription.findFirst({ where: { organizationId: req.auth!.organizationId } });
  res.json(subscription ?? { plan: "FREE", status: "active" });
}));
billingRouter.get("/usage", asyncHandler(async (req, res) => {
  const usage = await prisma.usageEvent.groupBy({ by: ["type"], where: { organizationId: req.auth!.organizationId }, _sum: { quantity: true } });
  res.json(usage.map((item) => ({ type: item.type, quantity: item._sum.quantity ?? 0 })));
}));

export const settingsRouter = Router();
settingsRouter.get("/", asyncHandler(async (req, res) => {
  const organization = await prisma.organization.findUnique({ where: { id: req.auth!.organizationId } });
  res.json(organization?.settings ?? {});
}));
settingsRouter.patch("/", asyncHandler(async (req, res) => {
  const body = z.record(z.string(), z.unknown()).parse(req.body);
  const organization = await prisma.organization.update({ where: { id: req.auth!.organizationId }, data: { settings: body as Prisma.InputJsonValue } });
  res.json(organization.settings);
}));
