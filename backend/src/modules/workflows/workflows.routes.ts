import { Router } from "express";
import { z } from "zod";
import type { Prisma } from "@prisma/client";
import { prisma } from "../../database/prisma.js";
import { asyncHandler } from "../../common/async-handler.js";
import { notFound } from "../../common/errors.js";
import { publishEvent } from "../../realtime/hub.js";

const nodeSchema = z.object({
  id: z.string(),
  type: z.string(),
  position: z.record(z.string(), z.unknown()),
  data: z.record(z.string(), z.unknown()),
});

const edgeSchema = z.object({
  id: z.string(),
  source: z.string(),
  target: z.string(),
  label: z.string().optional(),
  sourceHandle: z.string().optional(),
  targetHandle: z.string().optional(),
});

const saveWorkflowSchema = z.object({
  name: z.string().min(1),
  description: z.string().default(""),
  status: z.enum(["draft", "active", "inactive", "archived"]).default("draft"),
  folder: z.string().default("Unsorted"),
  nodes: z.array(nodeSchema).default([]),
  edges: z.array(edgeSchema).default([]),
});

function toDbStatus(status: string) {
  return status.toUpperCase() as "DRAFT" | "ACTIVE" | "INACTIVE" | "ARCHIVED";
}

function toApiWorkflow(workflow: Awaited<ReturnType<typeof prisma.workflow.findFirst>> & { nodes?: unknown[]; edges?: unknown[]; executions?: unknown[] }) {
  if (!workflow) return null;
  const nodes = ((workflow.nodes ?? []) as Array<{ nodeKey: string; type: string; position: unknown; data: unknown }>).map((node) => ({
    id: node.nodeKey,
    type: node.type,
    position: node.position,
    data: node.data,
  }));
  const edges = ((workflow.edges ?? []) as Array<{ edgeKey: string; source: string; target: string; label: string | null; sourceHandle: string | null; targetHandle: string | null }>).map((edge) => ({
    id: edge.edgeKey,
    source: edge.source,
    target: edge.target,
    label: edge.label ?? undefined,
    sourceHandle: edge.sourceHandle ?? undefined,
    targetHandle: edge.targetHandle ?? undefined,
  }));
  const lastRun = ((workflow.executions ?? []) as Array<{ status: string }>)[0];
  return {
    id: workflow.id,
    name: workflow.name,
    description: workflow.description,
    status: workflow.status.toLowerCase(),
    folder: workflow.folder,
    owner: "Workspace",
    nodeCount: nodes.length,
    updatedAt: workflow.updatedAt.toISOString(),
    lastRunStatus: lastRun?.status.toLowerCase(),
    version: workflow.version,
    nodes,
    edges,
  };
}

export const workflowsRouter = Router();

workflowsRouter.get("/", asyncHandler(async (req, res) => {
  const workflows = await prisma.workflow.findMany({
    where: { organizationId: req.auth!.organizationId },
    include: { nodes: true, edges: true, executions: { orderBy: { startedAt: "desc" }, take: 1 } },
    orderBy: { updatedAt: "desc" },
  });
  res.json(workflows.map(toApiWorkflow));
}));

workflowsRouter.post("/", asyncHandler(async (req, res) => {
  const body = z.object({ name: z.string().optional() }).parse(req.body);
  const workflow = await prisma.workflow.create({
    data: {
      organizationId: req.auth!.organizationId,
      userId: req.auth!.userId,
      name: body.name?.trim() || "Untitled Automation",
      description: "",
      status: "DRAFT",
      folder: "Unsorted",
      versions: {
        create: { version: 1, summary: "Initial version", snapshot: { nodes: [], edges: [] } },
      },
    },
    include: { nodes: true, edges: true, executions: true },
  });
  res.status(201).json(toApiWorkflow(workflow));
}));

workflowsRouter.get("/:id", asyncHandler(async (req, res) => {
  const workflow = await prisma.workflow.findFirst({
    where: { id: String(req.params.id), organizationId: req.auth!.organizationId },
    include: { nodes: true, edges: true, executions: { orderBy: { startedAt: "desc" }, take: 1 } },
  });
  if (!workflow) throw notFound("Workflow");
  res.json(toApiWorkflow(workflow));
}));

workflowsRouter.put("/:id", asyncHandler(async (req, res) => {
  const body = saveWorkflowSchema.parse(req.body);
  const workflow = await prisma.workflow.findFirst({ where: { id: String(req.params.id), organizationId: req.auth!.organizationId } });
  if (!workflow) throw notFound("Workflow");
  const nextVersion = workflow.version + 1;

  await prisma.$transaction([
    prisma.workflowNode.deleteMany({ where: { workflowId: workflow.id } }),
    prisma.workflowEdge.deleteMany({ where: { workflowId: workflow.id } }),
    prisma.workflow.update({
      where: { id: workflow.id },
      data: {
        name: body.name,
        description: body.description,
        status: toDbStatus(body.status),
        folder: body.folder,
        version: nextVersion,
        nodes: {
          create: body.nodes.map((node) => ({
            nodeKey: node.id,
            type: node.type,
            position: node.position as Prisma.InputJsonValue,
            data: node.data as Prisma.InputJsonValue,
          })),
        },
        edges: {
          create: body.edges.map((edge) => ({
            edgeKey: edge.id,
            source: edge.source,
            target: edge.target,
            label: edge.label,
            sourceHandle: edge.sourceHandle,
            targetHandle: edge.targetHandle,
          })),
        },
        versions: {
          create: {
            version: nextVersion,
            summary: `Updated ${body.nodes.length} node${body.nodes.length === 1 ? "" : "s"}`,
            snapshot: { ...body, version: nextVersion } as Prisma.InputJsonValue,
          },
        },
      },
    }),
  ]);

  const updated = await prisma.workflow.findUniqueOrThrow({
    where: { id: workflow.id },
    include: { nodes: true, edges: true, executions: { orderBy: { startedAt: "desc" }, take: 1 } },
  });
  res.json(toApiWorkflow(updated));
}));

workflowsRouter.post("/:id/duplicate", asyncHandler(async (req, res) => {
  const source = await prisma.workflow.findFirst({
    where: { id: String(req.params.id), organizationId: req.auth!.organizationId },
    include: { nodes: true, edges: true },
  });
  if (!source) throw notFound("Workflow");
  const copy = await prisma.workflow.create({
    data: {
      organizationId: source.organizationId,
      userId: req.auth!.userId,
      name: `${source.name} (copy)`,
      description: source.description,
      status: "DRAFT",
      folder: source.folder,
      nodes: { create: source.nodes.map((node) => ({ nodeKey: node.nodeKey, type: node.type, position: node.position as Prisma.InputJsonValue, data: node.data as Prisma.InputJsonValue })) },
      edges: { create: source.edges.map((edge) => ({ edgeKey: edge.edgeKey, source: edge.source, target: edge.target, label: edge.label, sourceHandle: edge.sourceHandle, targetHandle: edge.targetHandle })) },
      versions: { create: { version: 1, summary: `Duplicated from ${source.name}`, snapshot: { sourceWorkflowId: source.id } } },
    },
    include: { nodes: true, edges: true, executions: true },
  });
  res.status(201).json(toApiWorkflow(copy));
}));

workflowsRouter.post("/:id/archive", asyncHandler(async (req, res) => {
  const workflow = await prisma.workflow.update({
    where: { id: String(req.params.id) },
    data: { status: "ARCHIVED" },
    include: { nodes: true, edges: true, executions: true },
  });
  res.json(toApiWorkflow(workflow));
}));

workflowsRouter.delete("/:id", asyncHandler(async (req, res) => {
  const workflow = await prisma.workflow.findFirst({ where: { id: String(req.params.id), organizationId: req.auth!.organizationId } });
  if (!workflow) throw notFound("Workflow");
  await prisma.workflow.delete({ where: { id: workflow.id } });
  res.status(204).end();
}));

workflowsRouter.post("/:id/run", asyncHandler(async (req, res) => {
  const workflow = await prisma.workflow.findFirst({ where: { id: String(req.params.id), organizationId: req.auth!.organizationId }, include: { nodes: true } });
  if (!workflow) throw notFound("Workflow");
  const execution = await prisma.workflowExecution.create({
    data: {
      workflowId: workflow.id,
      status: "RUNNING",
      trigger: "manual",
      logs: { create: [{ status: "RUNNING", message: "Workflow execution started" }] },
    },
  });
  publishEvent({ type: "workflow.running", organizationId: req.auth!.organizationId, data: { workflowId: workflow.id, runId: execution.id } });
  res.status(202).json({ runId: execution.id });
}));

workflowsRouter.get("/:id/versions", asyncHandler(async (req, res) => {
  const versions = await prisma.workflowVersion.findMany({
    where: { workflowId: String(req.params.id), workflow: { organizationId: req.auth!.organizationId } },
    orderBy: { version: "desc" },
  });
  res.json(versions.map((version) => ({
    workflowId: version.workflowId,
    version: version.version,
    summary: version.summary,
    createdAt: version.createdAt.toISOString(),
  })));
}));

workflowsRouter.post("/:id/versions/:version/restore", asyncHandler(async (req, res) => {
  const version = Number(String(req.params.version));
  const snapshot = await prisma.workflowVersion.findFirst({
    where: { workflowId: String(req.params.id), version, workflow: { organizationId: req.auth!.organizationId } },
  });
  if (!snapshot) throw notFound("Workflow version");
  const workflow = await prisma.workflow.update({
    where: { id: String(req.params.id) },
    data: { version: { increment: 1 } },
    include: { nodes: true, edges: true, executions: true },
  });
  res.json(toApiWorkflow(workflow));
}));
