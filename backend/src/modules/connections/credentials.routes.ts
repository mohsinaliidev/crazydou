import { Router } from "express";
import { z } from "zod";
import { asyncHandler } from "../../common/async-handler.js";
import { credentialVault } from "../../security/credential-vault.js";

const credentialSchema = z.object({
  provider: z.string().min(1),
  label: z.string().min(1),
  secret: z.record(z.string(), z.unknown()),
});

export const credentialsRouter = Router();

credentialsRouter.post("/", asyncHandler(async (req, res) => {
  const body = credentialSchema.parse(req.body);
  const credential = await credentialVault.store({
    organizationId: req.auth!.organizationId,
    provider: body.provider,
    label: body.label,
    secret: body.secret,
  });
  res.status(201).json({
    id: credential.id,
    provider: credential.provider,
    label: credential.label,
    createdAt: credential.createdAt,
    updatedAt: credential.updatedAt,
  });
}));
