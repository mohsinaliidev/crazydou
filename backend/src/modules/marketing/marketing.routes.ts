import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../database/prisma.js";
import { asyncHandler } from "../../common/async-handler.js";

export const marketingRouter = Router();

marketingRouter.get("/workspace", asyncHandler(async (req, res) => {
  const organizationId = req.auth!.organizationId;
  const [socialAccounts, competitors, calendars, campaigns, reports] = await Promise.all([
    prisma.socialAccount.findMany({ where: { organizationId }, include: { metrics: true } }),
    prisma.competitor.findMany({ where: { organizationId }, include: { reports: true } }),
    prisma.contentItem.findMany({ where: { calendar: { organizationId } }, orderBy: { date: "asc" } }),
    prisma.campaign.findMany({ where: { adAccount: { organizationId } }, include: { metrics: true } }),
    prisma.sEOReport.findMany({ where: { seoProject: { organizationId } }, orderBy: { createdAt: "desc" }, take: 5 }),
  ]);

  res.json({
    socialAccounts: socialAccounts.map((account) => ({
      id: account.id,
      platform: account.platform === "X" ? "X" : account.platform[0] + account.platform.slice(1).toLowerCase(),
      handle: account.username,
      status: account.status,
      followers: Number((account.analytics as { followers?: number }).followers ?? 0),
      engagementRate: Number((account.analytics as { engagementRate?: number }).engagementRate ?? 0),
      reach: Number((account.analytics as { reach?: number }).reach ?? 0),
      postsPublished: Number((account.analytics as { postsPublished?: number }).postsPublished ?? 0),
      comments: Number((account.analytics as { comments?: number }).comments ?? 0),
      messages: Number((account.analytics as { messages?: number }).messages ?? 0),
      growthPct: Number((account.analytics as { growthPct?: number }).growthPct ?? 0),
      weeklyGrowth: (account.analytics as { weeklyGrowth?: number[] }).weeklyGrowth ?? [],
    })),
    competitors: competitors.map((competitor) => ({
      id: competitor.id,
      name: competitor.name,
      website: competitor.website,
      socialAccounts: (competitor.metadata as { socialAccounts?: string[] }).socialAccounts ?? [],
      contentFrequency: (competitor.metadata as { contentFrequency?: string }).contentFrequency ?? "Weekly",
      engagement: (competitor.metadata as { engagement?: string }).engagement ?? "Medium",
      bestPosts: (competitor.metadata as { bestPosts?: string[] }).bestPosts ?? [],
      opportunities: (competitor.metadata as { opportunities?: string[] }).opportunities ?? [],
      similarityScore: Number((competitor.metadata as { similarityScore?: number }).similarityScore ?? 0),
    })),
    calendar: calendars.map((item) => ({
      id: item.id,
      title: item.title,
      type: item.type[0] + item.type.slice(1).toLowerCase(),
      platform: item.platform === "X" ? "X" : item.platform[0] + item.platform.slice(1).toLowerCase(),
      date: item.date.toISOString(),
      status: item.status.toLowerCase(),
      caption: item.caption,
      hashtags: item.hashtags,
    })),
    campaigns: campaigns.map((campaign) => ({
      id: campaign.id,
      name: campaign.name,
      platform: campaign.adAccountId ? "Meta Ads" : "Google Ads",
      status: campaign.status,
      spend: campaign.budgetCents / 100,
      ctr: Number((campaign.metadata as { ctr?: number }).ctr ?? 0),
      conversions: Number((campaign.metadata as { conversions?: number }).conversions ?? 0),
      roi: Number((campaign.metadata as { roi?: number }).roi ?? 0),
      recommendation: (campaign.metadata as { recommendation?: string }).recommendation ?? "Monitor pacing and creative fatigue.",
    })),
    brand: {
      name: "Crazydou",
      voice: "Clear, expert, and action-oriented",
      audience: "Operators building AI-powered growth systems",
      colors: ["#111827", "#2563eb", "#16a34a"],
      fonts: ["Geist", "Geist Mono"],
      rules: ["Keep claims specific", "Show operational next steps"],
    },
    reports: reports.map((report) => ({ id: report.id, name: report.name, range: "Last 30 days", owner: "Workspace", status: report.status })),
    weeklyReach: [{ label: "Mon", value: 1200 }, { label: "Tue", value: 1800 }, { label: "Wed", value: 2200 }],
    engagementTrend: [{ label: "Week 1", value: 3.2 }, { label: "Week 2", value: 4.1 }],
    audienceActivity: [{ label: "Morning", value: 24 }, { label: "Evening", value: 42 }],
  });
}));

marketingRouter.post("/assistant", asyncHandler(async (req, res) => {
  const body = z.object({ message: z.string().min(1) }).parse(req.body);
  res.json({ reply: `Marketing AI queued a backend action plan for: ${body.message}` });
}));
