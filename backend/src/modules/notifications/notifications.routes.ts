import { Router } from "express";
import { prisma } from "../../database/prisma.js";
import { asyncHandler } from "../../common/async-handler.js";

export const notificationsRouter = Router();

notificationsRouter.get("/", asyncHandler(async (req, res) => {
  const notifications = await prisma.notification.findMany({
    where: { organizationId: req.auth!.organizationId },
    orderBy: { createdAt: "desc" },
  });
  res.json(notifications.map((notification) => ({
    id: notification.id,
    title: notification.title,
    description: notification.description,
    tone: notification.tone,
    createdAt: notification.createdAt.toISOString(),
    read: notification.read,
  })));
}));

notificationsRouter.post("/:id/read", asyncHandler(async (req, res) => {
  await prisma.notification.updateMany({
    where: { id: String(req.params.id), organizationId: req.auth!.organizationId },
    data: { read: true },
  });
  res.status(204).end();
}));
