import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { SignOptions } from "jsonwebtoken";
import crypto from "node:crypto";
import { z } from "zod";
import { prisma } from "../../database/prisma.js";
import { asyncHandler } from "../../common/async-handler.js";
import { ApiError, unauthorized } from "../../common/errors.js";
import { env } from "../../config/env.js";
import { requireAuth } from "../../guards/auth.guard.js";

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  organizationName: z.string().min(2).optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const refreshSchema = z.object({ refreshToken: z.string().min(20) });
const forgotPasswordSchema = z.object({ email: z.string().email() });
const resetPasswordSchema = z.object({ token: z.string().min(20), password: z.string().min(8) });
const verifyEmailSchema = z.object({ token: z.string().min(20) });

function hashToken(token: string) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

function addDays(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
}

async function issueTokens(userId: string, organizationId: string, role: "OWNER" | "ADMIN" | "MEMBER") {
  const payload = { userId, organizationId, role };
  const accessToken = jwt.sign(payload, env.JWT_ACCESS_SECRET, {
    expiresIn: env.ACCESS_TOKEN_TTL as SignOptions["expiresIn"],
  });
  const refreshToken = crypto.randomBytes(48).toString("hex");
  await prisma.refreshToken.create({
    data: {
      tokenHash: hashToken(refreshToken),
      userId,
      expiresAt: addDays(30),
    },
  });
  return { accessToken, refreshToken };
}

async function authPayload(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { memberships: { include: { organization: true }, take: 1 } },
  });
  if (!user || !user.memberships[0]) throw unauthorized();
  const membership = user.memberships[0];
  const tokens = await issueTokens(user.id, membership.organizationId, membership.role);
  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
      role: membership.role,
      emailVerifiedAt: user.emailVerifiedAt,
    },
    organization: membership.organization,
    ...tokens,
  };
}

export const authRouter = Router();

authRouter.post("/register", asyncHandler(async (req, res) => {
  const body = registerSchema.parse(req.body);
  const existing = await prisma.user.findUnique({ where: { email: body.email.toLowerCase() } });
  if (existing) throw new ApiError(409, "An account with this email already exists", "EMAIL_TAKEN");

  const passwordHash = await bcrypt.hash(body.password, 12);
  const emailVerificationToken = crypto.randomBytes(32).toString("hex");

  const user = await prisma.user.create({
    data: {
      name: body.name,
      email: body.email.toLowerCase(),
      passwordHash,
      role: "OWNER",
      emailVerificationToken,
      ownedOrganizations: {
        create: {
          name: body.organizationName ?? `${body.name}'s workspace`,
          plan: "FREE",
          settings: {},
        },
      },
    },
    include: { ownedOrganizations: true },
  });

  await prisma.organizationMember.create({
    data: { organizationId: user.ownedOrganizations[0].id, userId: user.id, role: "OWNER" },
  });

  res.status(201).json(await authPayload(user.id));
}));

authRouter.post("/login", asyncHandler(async (req, res) => {
  const body = loginSchema.parse(req.body);
  const user = await prisma.user.findUnique({ where: { email: body.email.toLowerCase() } });
  if (!user || !(await bcrypt.compare(body.password, user.passwordHash))) {
    throw new ApiError(401, "Invalid email or password", "INVALID_CREDENTIALS");
  }
  res.json(await authPayload(user.id));
}));

authRouter.post("/refresh", asyncHandler(async (req, res) => {
  const body = refreshSchema.parse(req.body);
  const stored = await prisma.refreshToken.findUnique({ where: { tokenHash: hashToken(body.refreshToken) } });
  if (!stored || stored.revokedAt || stored.expiresAt < new Date()) throw unauthorized();
  await prisma.refreshToken.update({ where: { id: stored.id }, data: { revokedAt: new Date() } });
  res.json(await authPayload(stored.userId));
}));

authRouter.post("/logout", requireAuth, asyncHandler(async (req, res) => {
  const body = refreshSchema.partial().parse(req.body);
  if (body.refreshToken) {
    await prisma.refreshToken.updateMany({
      where: { tokenHash: hashToken(body.refreshToken), userId: req.auth!.userId },
      data: { revokedAt: new Date() },
    });
  }
  res.status(204).end();
}));

authRouter.post("/forgot-password", asyncHandler(async (req, res) => {
  const body = forgotPasswordSchema.parse(req.body);
  const token = crypto.randomBytes(32).toString("hex");
  await prisma.user.updateMany({
    where: { email: body.email.toLowerCase() },
    data: { passwordResetToken: hashToken(token), passwordResetExpires: addDays(1) },
  });
  res.json({ ok: true, resetToken: env.NODE_ENV === "production" ? undefined : token });
}));

authRouter.post("/reset-password", asyncHandler(async (req, res) => {
  const body = resetPasswordSchema.parse(req.body);
  const user = await prisma.user.findFirst({
    where: { passwordResetToken: hashToken(body.token), passwordResetExpires: { gt: new Date() } },
  });
  if (!user) throw new ApiError(400, "Reset token is invalid or expired", "INVALID_RESET_TOKEN");
  await prisma.user.update({
    where: { id: user.id },
    data: {
      passwordHash: await bcrypt.hash(body.password, 12),
      passwordResetToken: null,
      passwordResetExpires: null,
    },
  });
  res.json({ ok: true });
}));

authRouter.post("/verify-email", asyncHandler(async (req, res) => {
  const body = verifyEmailSchema.parse(req.body);
  const user = await prisma.user.findFirst({ where: { emailVerificationToken: body.token } });
  if (!user) throw new ApiError(400, "Verification token is invalid", "INVALID_VERIFICATION_TOKEN");
  await prisma.user.update({
    where: { id: user.id },
    data: { emailVerifiedAt: new Date(), emailVerificationToken: null },
  });
  res.json({ ok: true });
}));

authRouter.get("/me", requireAuth, asyncHandler(async (req, res) => {
  res.json(await authPayload(req.auth!.userId));
}));
