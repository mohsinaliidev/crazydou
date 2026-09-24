import { Router } from "express";

export const catalogRouter = Router();

catalogRouter.get("/node-definitions", (_req, res) => {
  res.json([
    { id: "trigger.schedule", name: "Schedule Trigger", category: "trigger", description: "Run on a schedule" },
    { id: "ai.agent", name: "AI Agent", category: "ai", description: "Invoke a Crazydou agent" },
    { id: "social.publish", name: "Publish Post", category: "social", description: "Publish or schedule social content" },
    { id: "seo.audit", name: "SEO Audit", category: "seo", description: "Run a website audit" },
    { id: "approval.request", name: "Approval", category: "human", description: "Pause for human approval" },
  ]);
});

catalogRouter.get("/models", (_req, res) => {
  res.json([
    { id: "gpt-5-mini", provider: "OpenAI", name: "GPT-5 mini", status: "connected", contextWindow: 128000 },
    { id: "claude-sonnet-5", provider: "Anthropic", name: "Claude Sonnet 5", status: "mock", contextWindow: 200000 },
  ]);
});

catalogRouter.get("/connectors", (_req, res) => {
  res.json([
    { id: "meta", name: "Meta", category: "Social", description: "Facebook and Instagram publishing", status: "available", capabilities: ["oauth", "publish", "analytics"] },
    { id: "google-ads", name: "Google Ads", category: "Ads", description: "Campaign analytics and recommendations", status: "available", capabilities: ["oauth", "analytics"] },
    { id: "semrush", name: "Semrush", category: "SEO", description: "Keyword and competitor intelligence", status: "available", capabilities: ["api-key", "seo"] },
  ]);
});
