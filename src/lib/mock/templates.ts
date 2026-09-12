import type { TemplateRecord } from "@/types";

export const TEMPLATES: TemplateRecord[] = [
  {
    id: "tpl-seo-content-engine",
    workflowId: "wf-seo-content-engine",
    name: "AI SEO Content Pipeline",
    description: "Keyword research → AI writer → SEO analysis → publish after approval.",
    category: "seo",
    requiredApps: ["OpenAI", "WordPress"],
    usageCount: 2840,
    rating: 4.8,
  },
  {
    id: "tpl-lead-qualification",
    workflowId: "wf-lead-qualification",
    name: "Inbound Lead Qualifier",
    description: "Enrich and score inbound leads, then notify sales for hot leads.",
    category: "sales",
    requiredApps: ["Slack", "Webhook"],
    usageCount: 1920,
    rating: 4.6,
  },
  {
    id: "tpl-meta-ads-optimizer",
    workflowId: "wf-meta-ads-optimizer",
    name: "Meta Ads Creative & Launch",
    description: "Draft ad creative and copy, route for approval, and launch on Meta.",
    category: "marketing",
    requiredApps: ["OpenAI", "Meta Ads"],
    usageCount: 1340,
    rating: 4.5,
  },
  {
    id: "tpl-product-video-generator",
    workflowId: "wf-product-video-generator",
    name: "Product Video Generator",
    description: "Turn a product brief into a scripted, voiced, and rendered short video.",
    category: "ecommerce",
    requiredApps: ["OpenAI", "Media Generator"],
    usageCount: 860,
    rating: 4.4,
  },
  {
    id: "tpl-china-social-publisher",
    workflowId: "wf-china-social-publisher",
    name: "China Social Publisher",
    description: "Localize content and route it to WeChat, Douyin, or Xiaohongshu.",
    category: "operations",
    requiredApps: ["WeChat", "Douyin"],
    usageCount: 512,
    rating: 4.3,
  },
  {
    id: "tpl-repository-qa",
    workflowId: "wf-repository-qa",
    name: "Repository QA Agent",
    description: "Run a developer agent against a GitHub issue, test, and open a reviewed PR.",
    category: "development",
    requiredApps: ["GitHub"],
    usageCount: 2110,
    rating: 4.7,
  },
];

export function getTemplate(id: string): TemplateRecord | undefined {
  return TEMPLATES.find((template) => template.id === id);
}
