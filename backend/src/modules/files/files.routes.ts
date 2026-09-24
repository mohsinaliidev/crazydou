import { Router } from "express";
import multer from "multer";
import { prisma } from "../../database/prisma.js";
import { asyncHandler } from "../../common/async-handler.js";
import { storageService } from "../../storage/storage.service.js";

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 25 * 1024 * 1024 } });

export const filesRouter = Router();

filesRouter.post("/", upload.single("file"), asyncHandler(async (req, res) => {
  if (!req.file) return res.status(400).json({ error: { code: "FILE_REQUIRED", message: "Upload a file" } });
  const stored = await storageService.put(req.file);
  const file = await prisma.fileAsset.create({
    data: {
      userId: req.auth!.userId,
      filename: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size,
      storageKey: stored.storageKey,
      url: stored.url,
    },
  });
  res.status(201).json(file);
}));

filesRouter.get("/", asyncHandler(async (req, res) => {
  res.json(await prisma.fileAsset.findMany({ where: { userId: req.auth!.userId }, orderBy: { createdAt: "desc" } }));
}));

filesRouter.delete("/:id", asyncHandler(async (req, res) => {
  const file = await prisma.fileAsset.findFirst({ where: { id: String(req.params.id), userId: req.auth!.userId } });
  if (file) {
    await storageService.delete(file.storageKey);
    await prisma.fileAsset.delete({ where: { id: file.id } });
  }
  res.status(204).end();
}));
