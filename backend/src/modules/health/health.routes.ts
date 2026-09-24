import { Router } from "express";
import { prisma } from "../../database/prisma.js";
import { asyncHandler } from "../../common/async-handler.js";

export const healthRouter = Router();

healthRouter.get("/", asyncHandler(async (_req, res) => {
  await prisma.$queryRaw`SELECT 1`;
  res.json({ ok: true, service: "crazydou-backend", version: "0.4.0" });
}));
