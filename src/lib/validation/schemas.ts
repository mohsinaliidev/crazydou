import { z } from "zod";

export const registerSchema = z.object({
  email: z.email(),
  password: z.string().min(8, "Password must be at least 8 characters"),
  name: z.string().min(1).optional(),
  companyName: z.string().min(1).optional(),
});

export const socialAccountCreateSchema = z.object({
  platform: z.enum(["FACEBOOK", "INSTAGRAM", "LINKEDIN", "TIKTOK"]),
  accountName: z.string().min(1),
  externalAccountId: z.string().optional(),
  accessToken: z.string().min(1),
  refreshToken: z.string().optional(),
  tokenExpiresAt: z.coerce.date().optional(),
});

export const contentCreateSchema = z.object({
  socialAccountId: z.string().min(1).optional(),
  type: z.enum(["IMAGE", "VIDEO", "VOICE", "CAPTION", "HASHTAG", "AD"]),
  prompt: z.string().min(1).optional(),
  title: z.string().optional(),
  description: z.string().optional(),
});

export const contentUpdateSchema = z.object({
  title: z.string().optional(),
  description: z.string().optional(),
  status: z
    .enum(["DRAFT", "PENDING_REVIEW", "APPROVED", "SCHEDULED", "PUBLISHED", "FAILED"])
    .optional(),
  scheduledAt: z.coerce.date().optional(),
});

export const campaignCreateSchema = z.object({
  name: z.string().min(1),
  budget: z.coerce.number().nonnegative(),
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
});

export const websiteCreateSchema = z.object({
  domainUrl: z.url(),
});

export const keywordCreateSchema = z.object({
  term: z.string().min(1),
  source: z.enum(["PRIMARY", "EXPANSION", "GAP", "LSI"]).default("PRIMARY"),
});

export const competitorAnalysisCreateSchema = z.object({
  brandName: z.string().min(1),
  platform: z.enum(["FACEBOOK", "INSTAGRAM", "LINKEDIN", "TIKTOK"]),
});

export const advertisementCreateSchema = z.object({
  platform: z.enum(["FACEBOOK", "INSTAGRAM", "LINKEDIN", "TIKTOK"]),
  budget: z.coerce.number().nonnegative(),
});
