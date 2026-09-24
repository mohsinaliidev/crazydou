import { Router } from "express";
import { prisma } from "../../database/prisma.js";
import { asyncHandler } from "../../common/async-handler.js";

const templates = [
  { id: "tpl-seo-audit", name: "SEO Audit Pipeline", description: "Audit, cluster, brief, and report.", category: "SEO", workflowId: "seed-seo-workflow" },
  { id: "tpl-social-launch", name: "Social Launch Calendar", description: "Generate, approve, and schedule launch content.", category: "Social", workflowId: "seed-social-workflow" },
];

export const templatesRouter = Router();

templatesRouter.get("/", (_req, res) => {
  res.json(templates);
});

templatesRouter.post("/:id/install", asyncHandler(async (req, res) => {
  const template = templates.find((item) => item.id === String(req.params.id)) ?? templates[0];
  const workflow = await prisma.workflow.create({
    data: {
      organizationId: req.auth!.organizationId,
      userId: req.auth!.userId,
      name: template.name,
      description: template.description,
      folder: "Templates",
      status: "DRAFT",
      versions: { create: { version: 1, summary: `Installed ${template.name}`, snapshot: template } },
    },
    include: { nodes: true, edges: true, executions: true },
  });
  res.status(201).json({
    id: workflow.id,
    name: workflow.name,
    description: workflow.description,
    status: workflow.status.toLowerCase(),
    folder: workflow.folder,
    owner: "Workspace",
    nodeCount: 0,
    updatedAt: workflow.updatedAt.toISOString(),
    version: workflow.version,
    nodes: [],
    edges: [],
  });
}));
