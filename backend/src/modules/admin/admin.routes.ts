import { Router } from "express";
import { prisma } from "../../database/prisma.js";
import { asyncHandler } from "../../common/async-handler.js";
import { requireRole } from "../../guards/roles.guard.js";

export const adminRouter = Router();

adminRouter.use(requireRole("OWNER", "ADMIN"));

adminRouter.get("/overview", asyncHandler(async (_req, res) => {
  const [users, organizations, workflows, executions, generations, logs] = await Promise.all([
    prisma.user.count(),
    prisma.organization.count(),
    prisma.workflow.count(),
    prisma.workflowExecution.count(),
    prisma.generationRequest.count(),
    prisma.systemLog.findMany({ orderBy: { createdAt: "desc" }, take: 50 }),
  ]);
  res.json({ users, organizations, workflows, executions, generations, logs });
}));

adminRouter.get("/users", asyncHandler(async (_req, res) => {
  res.json(await prisma.user.findMany({ orderBy: { createdAt: "desc" }, take: 100 }));
}));

adminRouter.get("/organizations", asyncHandler(async (_req, res) => {
  res.json(await prisma.organization.findMany({ include: { owner: true, subscriptions: true }, orderBy: { createdAt: "desc" }, take: 100 }));
}));

adminRouter.get("/usage", asyncHandler(async (_req, res) => {
  res.json(await prisma.usageEvent.groupBy({ by: ["type"], _sum: { quantity: true } }));
}));

adminRouter.get("/system-logs", asyncHandler(async (_req, res) => {
  res.json(await prisma.systemLog.findMany({ orderBy: { createdAt: "desc" }, take: 100 }));
}));

adminRouter.get("/ai-costs", asyncHandler(async (_req, res) => {
  const costs = await prisma.generationRequest.groupBy({ by: ["provider", "model"], _sum: { costCents: true }, _count: true });
  res.json(costs);
}));
