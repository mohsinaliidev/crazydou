import { Router } from "express";
import { prisma } from "../../database/prisma.js";
import { asyncHandler } from "../../common/async-handler.js";
import { notFound } from "../../common/errors.js";

function toApiRun(run: Awaited<ReturnType<typeof prisma.workflowExecution.findFirst>> & { workflow?: { id: string; name: string; user?: { name: string } } | null; logs?: Array<{ nodeId: string | null; status: string; createdAt: Date; message: string }> }) {
  if (!run || !run.workflow) return null;
  return {
    id: run.id,
    workflowId: run.workflow.id,
    workflowName: run.workflow.name,
    status: run.status.toLowerCase(),
    trigger: run.trigger,
    owner: run.workflow.user?.name ?? "Workspace",
    startedAt: run.startedAt.toISOString(),
    durationMs: run.durationMs ?? undefined,
    nodeStates: (run.logs ?? []).map((log) => ({
      nodeId: log.nodeId ?? "workflow",
      status: log.status.toLowerCase(),
      startedAt: log.createdAt.toISOString(),
      message: log.message,
    })),
  };
}

export const runsRouter = Router();

runsRouter.get("/", asyncHandler(async (req, res) => {
  const runs = await prisma.workflowExecution.findMany({
    where: { workflow: { organizationId: req.auth!.organizationId } },
    include: { workflow: { include: { user: true } }, logs: true },
    orderBy: { startedAt: "desc" },
  });
  res.json(runs.map(toApiRun));
}));

runsRouter.get("/:id", asyncHandler(async (req, res) => {
  const run = await prisma.workflowExecution.findFirst({
    where: { id: String(req.params.id), workflow: { organizationId: req.auth!.organizationId } },
    include: { workflow: { include: { user: true } }, logs: true },
  });
  if (!run) throw notFound("Run");
  res.json(toApiRun(run));
}));
