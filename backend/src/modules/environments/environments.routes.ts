import { Router } from "express";
import { z } from "zod";
import { asyncHandler } from "../../common/async-handler.js";

const environments = new Map<string, { id: string; tier: string; label: string; variables: Array<{ key: string; value: string; secret: boolean }> }>([
  ["development", { id: "development", tier: "development", label: "Development", variables: [] }],
  ["production", { id: "production", tier: "production", label: "Production", variables: [] }],
]);

export const environmentsRouter = Router();

environmentsRouter.get("/", asyncHandler(async (_req, res) => {
  res.json(Array.from(environments.values()));
}));

environmentsRouter.put("/:id/variables", asyncHandler(async (req, res) => {
  const body = z.object({ key: z.string().min(1), value: z.string(), secret: z.boolean() }).parse(req.body);
  const env = environments.get(String(req.params.id)) ?? { id: String(req.params.id), tier: "development", label: String(req.params.id), variables: [] };
  env.variables = [...env.variables.filter((variable) => variable.key !== body.key), body];
  environments.set(env.id, env);
  res.json(env);
}));

environmentsRouter.delete("/:id/variables/:key", asyncHandler(async (req, res) => {
  const env = environments.get(String(req.params.id));
  if (!env) return res.status(204).end();
  env.variables = env.variables.filter((variable) => variable.key !== String(req.params.key));
  res.json(env);
}));
