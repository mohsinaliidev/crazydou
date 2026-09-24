import type { Request } from "express";
import type { ZodSchema } from "zod";

export function validateBody<T>(schema: ZodSchema<T>, req: Request): T {
  return schema.parse(req.body);
}
