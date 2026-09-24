import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../database/prisma.js";
import { asyncHandler } from "../../common/async-handler.js";
import { notFound } from "../../common/errors.js";

const agentSchema = z.object({
  name: z.string().min(1),
  role: z.string().default(""),
  description: z.string().default(""),
  primaryModel: z.string().default("gpt-5-mini"),
  fallbackModel: z.string().optional(),
  temperature: z.number().min(0).max(2).default(0.4),
  systemInstructions: z.string().default("You are a helpful assistant."),
  tools: z.array(z.string()).default([]),
  knowledge: z.array(z.string()).default([]),
  memory: z.enum(["none", "session", "project"]).default("session"),
  status: z.enum(["ready", "draft", "disabled"]).default("draft"),
});

function toDbStatus(status: string) {
  return status.toUpperCase() as "READY" | "DRAFT" | "DISABLED";
}

function toApiAgent(agent: Awaited<ReturnType<typeof prisma.agent.findFirst>>) {
  if (!agent) return null;
  return {
    id: agent.id,
    name: agent.name,
    role: agent.role,
    description: agent.description,
    primaryModel: agent.model,
    fallbackModel: agent.fallbackModel ?? undefined,
    temperature: agent.temperature,
    systemInstructions: agent.instructions,
    tools: agent.tools,
    knowledge: agent.knowledge,
    memory: (agent.memory as { mode?: string }).mode ?? "session",
    status: agent.status.toLowerCase(),
  };
}

export const agentsRouter = Router();

agentsRouter.get("/", asyncHandler(async (req, res) => {
  const agents = await prisma.agent.findMany({ where: { organizationId: req.auth!.organizationId }, orderBy: { updatedAt: "desc" } });
  res.json(agents.map(toApiAgent));
}));

agentsRouter.post("/", asyncHandler(async (req, res) => {
  const agent = await prisma.agent.create({
    data: {
      organizationId: req.auth!.organizationId,
      userId: req.auth!.userId,
      name: "New Agent",
      role: "Describe what this agent does",
      description: "",
      instructions: "You are a helpful assistant.",
      model: "gpt-5-mini",
      memory: { mode: "session" },
      tools: [],
      knowledge: [],
      status: "DRAFT",
    },
  });
  res.status(201).json(toApiAgent(agent));
}));

agentsRouter.get("/:id", asyncHandler(async (req, res) => {
  const agent = await prisma.agent.findFirst({ where: { id: String(req.params.id), organizationId: req.auth!.organizationId } });
  if (!agent) throw notFound("Agent");
  res.json(toApiAgent(agent));
}));

agentsRouter.put("/:id", asyncHandler(async (req, res) => {
  const body = agentSchema.parse(req.body);
  const existing = await prisma.agent.findFirst({ where: { id: String(req.params.id), organizationId: req.auth!.organizationId } });
  if (!existing) throw notFound("Agent");
  const agent = await prisma.agent.update({
    where: { id: existing.id },
    data: {
      name: body.name,
      role: body.role,
      description: body.description,
      model: body.primaryModel,
      fallbackModel: body.fallbackModel,
      temperature: body.temperature,
      instructions: body.systemInstructions,
      tools: body.tools,
      knowledge: body.knowledge,
      memory: { mode: body.memory },
      status: toDbStatus(body.status),
    },
  });
  res.json(toApiAgent(agent));
}));

agentsRouter.delete("/:id", asyncHandler(async (req, res) => {
  const existing = await prisma.agent.findFirst({ where: { id: String(req.params.id), organizationId: req.auth!.organizationId } });
  if (!existing) throw notFound("Agent");
  await prisma.agent.delete({ where: { id: existing.id } });
  res.status(204).end();
}));

agentsRouter.post("/:id/execute", asyncHandler(async (req, res) => {
  const body = z.object({ message: z.string().min(1) }).parse(req.body);
  const agent = await prisma.agent.findFirst({ where: { id: String(req.params.id), organizationId: req.auth!.organizationId } });
  if (!agent) throw notFound("Agent");
  const output = `${agent.name}: Simulated Phase 4 execution for "${body.message}" using ${agent.model}.`;
  const run = await prisma.agentRun.create({ data: { agentId: agent.id, input: body.message, output } });
  res.json({ reply: output, runId: run.id });
}));

agentsRouter.get("/:id/history", asyncHandler(async (req, res) => {
  const runs = await prisma.agentRun.findMany({
    where: { agentId: String(req.params.id), agent: { organizationId: req.auth!.organizationId } },
    orderBy: { createdAt: "desc" },
  });
  res.json(runs);
}));
