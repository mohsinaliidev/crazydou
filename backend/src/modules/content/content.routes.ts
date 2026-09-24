import { Router } from "express";
import { z } from "zod";
import type { Prisma } from "@prisma/client";
import { prisma } from "../../database/prisma.js";
import { asyncHandler } from "../../common/async-handler.js";
import { MockGenerationProvider } from "../../providers/ai-provider.js";

const provider = new MockGenerationProvider();

export const contentRouter = Router();

contentRouter.get("/", asyncHandler(async (req, res) => {
  res.json(await prisma.contentAsset.findMany({ where: { organizationId: req.auth!.organizationId }, orderBy: { updatedAt: "desc" } }));
}));

contentRouter.post("/generate", asyncHandler(async (req, res) => {
  const body = z.object({ prompt: z.string().min(1), type: z.enum(["IMAGE", "VIDEO", "BLOG", "ADVERTISEMENT", "STORY", "DOCUMENT"]).default("IMAGE"), model: z.string().optional() }).parse(req.body);
  const result = await provider.generate({ prompt: body.prompt, model: body.model, userId: req.auth!.userId });
  const request = await prisma.generationRequest.create({
    data: { userId: req.auth!.userId, prompt: body.prompt, model: result.model, provider: result.provider, status: "completed", output: result.output as Prisma.InputJsonValue, costCents: result.costCents },
  });
  const asset = await prisma.contentAsset.create({
    data: { organizationId: req.auth!.organizationId, title: body.prompt.slice(0, 80), type: body.type, prompt: body.prompt, body: result.output.text },
  });
  res.status(201).json({ request, asset });
}));

contentRouter.patch("/:id", asyncHandler(async (req, res) => {
  const body = z.object({ title: z.string().optional(), body: z.string().optional(), hashtags: z.array(z.string()).optional() }).parse(req.body);
  res.json(await prisma.contentAsset.update({ where: { id: String(req.params.id) }, data: body }));
}));

contentRouter.delete("/:id", asyncHandler(async (req, res) => {
  await prisma.contentAsset.delete({ where: { id: String(req.params.id) } });
  res.status(204).end();
}));
