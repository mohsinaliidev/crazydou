import { Router } from "express";
import { prisma } from "../../database/prisma.js";
import { asyncHandler } from "../../common/async-handler.js";

export const dashboardRouter = Router();

dashboardRouter.get("/", asyncHandler(async (req, res) => {
  const organizationId = req.auth!.organizationId;
  const [
    workflows,
    agents,
    seoProjects,
    socialAccounts,
    campaigns,
    executions,
    usageEvents,
  ] = await Promise.all([
    prisma.workflow.findMany({ where: { organizationId }, orderBy: { updatedAt: "desc" }, take: 6 }),
    prisma.agent.findMany({ where: { organizationId }, orderBy: { updatedAt: "desc" }, take: 6 }),
    prisma.sEOProject.findMany({ where: { organizationId }, take: 6 }),
    prisma.socialAccount.findMany({ where: { organizationId }, take: 6 }),
    prisma.campaign.findMany({ where: { adAccount: { organizationId } }, include: { metrics: true }, take: 6 }),
    prisma.workflowExecution.findMany({
      where: { workflow: { organizationId } },
      orderBy: { startedAt: "desc" },
      take: 10,
      include: { workflow: true },
    }),
    prisma.usageEvent.groupBy({ by: ["type"], where: { organizationId }, _sum: { quantity: true } }),
  ]);

  res.json({
    projects: seoProjects,
    workflows,
    agents,
    seoReports: seoProjects,
    socialAccounts,
    campaigns,
    recentExecutions: executions,
    usage: usageEvents.map((event) => ({ type: event.type, quantity: event._sum.quantity ?? 0 })),
    stats: {
      workflows: workflows.length,
      agents: agents.length,
      socialAccounts: socialAccounts.length,
      campaigns: campaigns.length,
    },
  });
}));
