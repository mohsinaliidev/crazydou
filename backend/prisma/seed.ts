import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("Crazydou123!", 12);

  const user = await prisma.user.upsert({
    where: { email: "owner@crazydou.local" },
    update: {},
    create: {
      name: "Crazydou Owner",
      email: "owner@crazydou.local",
      passwordHash,
      role: "OWNER",
      emailVerifiedAt: new Date(),
    },
  });

  const organization = await prisma.organization.upsert({
    where: { id: "org-crazydou-demo" },
    update: {},
    create: {
      id: "org-crazydou-demo",
      name: "Crazydou Demo Workspace",
      ownerId: user.id,
      plan: "PRO",
      settings: { timezone: "Asia/Karachi", apiMode: "http" },
    },
  });

  await prisma.organizationMember.upsert({
    where: { organizationId_userId: { organizationId: organization.id, userId: user.id } },
    update: {},
    create: { organizationId: organization.id, userId: user.id, role: "OWNER" },
  });

  const workflow = await prisma.workflow.upsert({
    where: { id: "wf-growth-system" },
    update: {},
    create: {
      id: "wf-growth-system",
      organizationId: organization.id,
      userId: user.id,
      name: "SEO to Social Growth System",
      description: "Audit a page, generate recommendations, and schedule social promotion.",
      status: "ACTIVE",
      folder: "Growth",
      nodes: {
        create: [
          { nodeKey: "trigger-1", type: "trigger.schedule", position: { x: 80, y: 120 }, data: { label: "Every Monday" } },
          { nodeKey: "seo-1", type: "seo.audit", position: { x: 360, y: 120 }, data: { url: "https://crazydou.com" } },
          { nodeKey: "agent-1", type: "ai.agent", position: { x: 640, y: 120 }, data: { prompt: "Create an action plan" } },
        ],
      },
      edges: {
        create: [
          { edgeKey: "edge-1", source: "trigger-1", target: "seo-1" },
          { edgeKey: "edge-2", source: "seo-1", target: "agent-1" },
        ],
      },
      versions: { create: { version: 1, summary: "Seed workflow", snapshot: { seeded: true } } },
    },
  });

  await prisma.workflowExecution.create({
    data: {
      workflowId: workflow.id,
      status: "SUCCESS",
      trigger: "manual",
      finishedAt: new Date(),
      durationMs: 1840,
      logs: {
        create: [
          { nodeId: "trigger-1", status: "SUCCESS", message: "Schedule trigger evaluated" },
          { nodeId: "seo-1", status: "SUCCESS", message: "SEO audit completed" },
          { nodeId: "agent-1", status: "SUCCESS", message: "Agent generated recommendations" },
        ],
      },
    },
  });

  await prisma.agent.upsert({
    where: { id: "agent-growth-strategist" },
    update: {},
    create: {
      id: "agent-growth-strategist",
      organizationId: organization.id,
      userId: user.id,
      name: "Growth Strategist",
      type: "marketing",
      role: "Plans multi-channel growth plays",
      description: "Analyzes SEO, competitors, ads, and content performance.",
      instructions: "Create specific operating recommendations with next actions.",
      model: "gpt-5-mini",
      tools: ["seo.audit", "competitor.analyze", "content.generate"],
      memory: { mode: "project" },
      knowledge: ["brand-guidelines", "campaign-history"],
      status: "READY",
    },
  });

  await prisma.connection.upsert({
    where: { id: "conn-meta-demo" },
    update: {},
    create: {
      id: "conn-meta-demo",
      organizationId: organization.id,
      connectorId: "meta",
      connectorName: "Meta",
      name: "Meta Business Demo",
      status: "MOCK",
      capabilities: ["publish", "analytics"],
      secretRef: "vault://demo/meta",
    },
  });

  const socialAccount = await prisma.socialAccount.upsert({
    where: { id: "social-instagram-demo" },
    update: {},
    create: {
      id: "social-instagram-demo",
      organizationId: organization.id,
      platform: "INSTAGRAM",
      username: "@crazydou",
      accountLabel: "Crazydou Instagram",
      status: "connected",
      analytics: { followers: 18420, engagementRate: 4.8, reach: 94000, postsPublished: 42, comments: 384, messages: 91, growthPct: 8.2, weeklyGrowth: [2, 4, 5, 8, 7, 11, 9] },
    },
  });

  await prisma.post.create({
    data: {
      organizationId: organization.id,
      socialAccountId: socialAccount.id,
      title: "AI work operating system launch",
      caption: "Build, automate, and operate with AI.",
      hashtags: ["#AI", "#Automation", "#SaaS"],
      status: "SCHEDULED",
      schedule: { create: { scheduledAt: new Date(Date.now() + 86_400_000), timezone: "Asia/Karachi" } },
    },
  });

  const seoProject = await prisma.sEOProject.upsert({
    where: { id: "seo-crazydou-site" },
    update: {},
    create: {
      id: "seo-crazydou-site",
      organizationId: organization.id,
      name: "Crazydou Website",
      website: "https://crazydou.com",
      audits: { create: { status: "completed", score: 88, findings: [{ title: "Improve feature-page internal links" }] } },
      keywords: { create: [{ phrase: "ai workflow automation", volume: 5400, difficulty: 48, intent: "commercial" }] },
      reports: { create: { name: "September SEO Operations Report", status: "ready", data: { score: 88 } } },
    },
  });

  await prisma.backlink.create({
    data: { seoProjectId: seoProject.id, sourceUrl: "https://example.com/ai-tools", targetUrl: "https://crazydou.com", authority: 42 },
  });

  await prisma.competitor.upsert({
    where: { id: "competitor-demo" },
    update: {},
    create: {
      id: "competitor-demo",
      organizationId: organization.id,
      name: "Automation Suite X",
      website: "https://example.com",
      metadata: {
        socialAccounts: ["LinkedIn", "YouTube"],
        contentFrequency: "4 posts/week",
        engagement: "High on workflow tutorials",
        bestPosts: ["AI workflow teardown", "SEO automation playbook"],
        opportunities: ["Comparison pages", "Integration templates"],
        similarityScore: 74,
      },
    },
  });

  const adAccount = await prisma.adAccount.upsert({
    where: { id: "ad-meta-demo" },
    update: {},
    create: { id: "ad-meta-demo", organizationId: organization.id, platform: "Meta Ads", accountName: "Crazydou Meta Ads" },
  });

  await prisma.campaign.upsert({
    where: { id: "campaign-demo" },
    update: {},
    create: {
      id: "campaign-demo",
      adAccountId: adAccount.id,
      name: "Workflow Builder Launch",
      status: "active",
      budgetCents: 250000,
      metadata: { ctr: 2.9, conversions: 128, roi: 3.4, recommendation: "Increase budget on creative variant B." },
    },
  });

  const calendar = await prisma.contentCalendar.upsert({
    where: { id: "calendar-growth" },
    update: {},
    create: { id: "calendar-growth", organizationId: organization.id, name: "Growth Calendar", timezone: "Asia/Karachi" },
  });

  await prisma.contentItem.create({
    data: {
      calendarId: calendar.id,
      title: "Workflow builder demo clip",
      type: "VIDEO",
      platform: "LINKEDIN",
      date: new Date(Date.now() + 172_800_000),
      status: "REVIEW",
      caption: "A compact look at Crazydou automations.",
      hashtags: ["#WorkflowAutomation"],
    },
  });

  await prisma.notification.createMany({
    data: [
      { organizationId: organization.id, userId: user.id, title: "Workflow completed", description: "SEO to Social Growth System finished successfully.", tone: "success" },
      { organizationId: organization.id, userId: user.id, title: "Approval required", description: "LinkedIn launch post is ready for review.", tone: "warning" },
    ],
    skipDuplicates: true,
  });

  await prisma.subscription.upsert({
    where: { id: "sub-demo" },
    update: {},
    create: { id: "sub-demo", organizationId: organization.id, plan: "PRO", status: "active" },
  });

  await prisma.usageEvent.createMany({
    data: [
      { organizationId: organization.id, type: "workflow_execution", quantity: 24 },
      { organizationId: organization.id, type: "ai_generation", quantity: 18 },
      { organizationId: organization.id, type: "storage_mb", quantity: 420 },
      { organizationId: organization.id, type: "api_call", quantity: 980 },
    ],
  });

  await prisma.systemLog.create({
    data: { level: "info", message: "Seed data loaded", metadata: { organizationId: organization.id } },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
