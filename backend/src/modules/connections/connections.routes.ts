import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../database/prisma.js";
import { asyncHandler } from "../../common/async-handler.js";
import { notFound } from "../../common/errors.js";

const createSchema = z.object({
  connectorId: z.string(),
  connectorName: z.string(),
  name: z.string(),
  capabilities: z.array(z.string()).default([]),
});

function toApiConnection(connection: Awaited<ReturnType<typeof prisma.connection.findFirst>>) {
  if (!connection) return null;
  return {
    id: connection.id,
    connectorId: connection.connectorId,
    connectorName: connection.connectorName,
    name: connection.name,
    workspaceId: connection.organizationId,
    status: connection.status.toLowerCase(),
    capabilities: connection.capabilities,
    updatedAt: connection.updatedAt.toISOString(),
  };
}

export const connectionsRouter = Router();

connectionsRouter.get("/", asyncHandler(async (req, res) => {
  const connections = await prisma.connection.findMany({ where: { organizationId: req.auth!.organizationId }, orderBy: { updatedAt: "desc" } });
  res.json(connections.map(toApiConnection));
}));

connectionsRouter.post("/", asyncHandler(async (req, res) => {
  const body = createSchema.parse(req.body);
  const connection = await prisma.connection.create({
    data: { ...body, organizationId: req.auth!.organizationId, status: "CONNECTED" },
  });
  res.status(201).json(toApiConnection(connection));
}));

connectionsRouter.post("/:id/test", asyncHandler(async (req, res) => {
  const connection = await prisma.connection.findFirst({ where: { id: String(req.params.id), organizationId: req.auth!.organizationId } });
  if (!connection) throw notFound("Connection");
  const updated = await prisma.connection.update({ where: { id: connection.id }, data: { status: "CONNECTED" } });
  res.json(toApiConnection(updated));
}));

connectionsRouter.post("/:id/reconnect", asyncHandler(async (req, res) => {
  const connection = await prisma.connection.findFirst({ where: { id: String(req.params.id), organizationId: req.auth!.organizationId } });
  if (!connection) throw notFound("Connection");
  const updated = await prisma.connection.update({ where: { id: connection.id }, data: { status: "CONNECTED" } });
  res.json(toApiConnection(updated));
}));

connectionsRouter.delete("/:id", asyncHandler(async (req, res) => {
  const connection = await prisma.connection.findFirst({ where: { id: String(req.params.id), organizationId: req.auth!.organizationId } });
  if (!connection) throw notFound("Connection");
  await prisma.connection.delete({ where: { id: connection.id } });
  res.status(204).end();
}));
