import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../database/prisma.js";
import { asyncHandler } from "../../common/async-handler.js";
import { notFound } from "../../common/errors.js";

function toApiMember(member: { id: string; role: string; status: string; createdAt: Date; user: { name: string; email: string } }) {
  return {
    id: member.id,
    name: member.user.name,
    email: member.user.email,
    role: member.role.toLowerCase() === "member" ? "editor" : member.role.toLowerCase(),
    status: member.status,
    avatarInitials: member.user.name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase(),
    joinedAt: member.createdAt.toISOString(),
  };
}

export const teamRouter = Router();

teamRouter.get("/", asyncHandler(async (req, res) => {
  const members = await prisma.organizationMember.findMany({
    where: { organizationId: req.auth!.organizationId },
    include: { user: true },
    orderBy: { createdAt: "asc" },
  });
  res.json(members.map(toApiMember));
}));

teamRouter.post("/invite", asyncHandler(async (req, res) => {
  const body = z.object({ email: z.string().email(), role: z.enum(["owner", "admin", "editor", "viewer"]) }).parse(req.body);
  const user = await prisma.user.upsert({
    where: { email: body.email.toLowerCase() },
    update: {},
    create: {
      email: body.email.toLowerCase(),
      name: body.email.split("@")[0],
      passwordHash: "invited-user-set-password",
      role: body.role === "admin" ? "ADMIN" : "MEMBER",
    },
  });
  const member = await prisma.organizationMember.create({
    data: {
      organizationId: req.auth!.organizationId,
      userId: user.id,
      role: body.role === "admin" ? "ADMIN" : body.role === "owner" ? "OWNER" : "MEMBER",
      status: "invited",
    },
    include: { user: true },
  });
  res.status(201).json(toApiMember(member));
}));

teamRouter.patch("/:id", asyncHandler(async (req, res) => {
  const body = z.object({ role: z.enum(["owner", "admin", "editor", "viewer"]) }).parse(req.body);
  const member = await prisma.organizationMember.findFirst({ where: { id: String(req.params.id), organizationId: req.auth!.organizationId } });
  if (!member) throw notFound("Team member");
  const updated = await prisma.organizationMember.update({
    where: { id: member.id },
    data: { role: body.role === "admin" ? "ADMIN" : body.role === "owner" ? "OWNER" : "MEMBER" },
    include: { user: true },
  });
  res.json(toApiMember(updated));
}));

teamRouter.delete("/:id", asyncHandler(async (req, res) => {
  const member = await prisma.organizationMember.findFirst({ where: { id: String(req.params.id), organizationId: req.auth!.organizationId } });
  if (!member) throw notFound("Team member");
  await prisma.organizationMember.delete({ where: { id: member.id } });
  res.status(204).end();
}));
