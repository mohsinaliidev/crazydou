import { Router } from "express";
import type { PrismaClient } from "@prisma/client";
import type { ZodSchema } from "zod";
import { asyncHandler } from "../../common/async-handler.js";
import { notFound } from "../../common/errors.js";

type CrudOptions<TCreate, TUpdate> = {
  prisma: PrismaClient;
  model: keyof PrismaClient;
  createSchema: ZodSchema<TCreate>;
  updateSchema: ZodSchema<TUpdate>;
  organizationScoped?: boolean;
  userScoped?: boolean;
  include?: Record<string, unknown>;
  orderBy?: Record<string, unknown>;
  mapCreate?: (body: TCreate, auth: NonNullable<Express.Request["auth"]>) => Record<string, unknown>;
  mapUpdate?: (body: TUpdate) => Record<string, unknown>;
};

export function createCrudRouter<TCreate, TUpdate>(options: CrudOptions<TCreate, TUpdate>) {
  const router = Router();
  const delegate = (options.prisma as unknown as Record<string, unknown>)[options.model as string] as {
    findMany(args?: unknown): Promise<unknown[]>;
    findFirst(args?: unknown): Promise<unknown | null>;
    create(args: unknown): Promise<unknown>;
    update(args: unknown): Promise<unknown>;
    delete(args: unknown): Promise<unknown>;
  };

  function scope(auth: NonNullable<Express.Request["auth"]>) {
    return options.organizationScoped ? { organizationId: auth.organizationId } : {};
  }

  router.get("/", asyncHandler(async (req, res) => {
    const where = req.auth ? scope(req.auth) : {};
    res.json(await delegate.findMany({ where, include: options.include, orderBy: options.orderBy ?? { createdAt: "desc" } }));
  }));

  router.get("/:id", asyncHandler(async (req, res) => {
    const where = { id: String(req.params.id), ...(req.auth ? scope(req.auth) : {}) };
    const item = await delegate.findFirst({ where, include: options.include });
    if (!item) throw notFound();
    res.json(item);
  }));

  router.post("/", asyncHandler(async (req, res) => {
    const body = options.createSchema.parse(req.body);
    const auth = req.auth!;
    const data = options.mapCreate ? options.mapCreate(body, auth) : body as Record<string, unknown>;
    if (options.organizationScoped) data.organizationId = auth.organizationId;
    if (options.userScoped) data.userId = auth.userId;
    res.status(201).json(await delegate.create({ data, include: options.include }));
  }));

  router.patch("/:id", asyncHandler(async (req, res) => {
    const body = options.updateSchema.parse(req.body);
    const where = { id: String(req.params.id), ...(req.auth ? scope(req.auth) : {}) };
    const existing = await delegate.findFirst({ where });
    if (!existing) throw notFound();
    const data = options.mapUpdate ? options.mapUpdate(body) : body as Record<string, unknown>;
    res.json(await delegate.update({ where: { id: String(req.params.id) }, data, include: options.include }));
  }));

  router.delete("/:id", asyncHandler(async (req, res) => {
    const where = { id: String(req.params.id), ...(req.auth ? scope(req.auth) : {}) };
    const existing = await delegate.findFirst({ where });
    if (!existing) throw notFound();
    await delegate.delete({ where: { id: String(req.params.id) } });
    res.status(204).end();
  }));

  return router;
}
