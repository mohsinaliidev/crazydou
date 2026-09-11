import {
  buildChinaFlow,
  buildDeveloperFlow,
  buildMarketingFlow,
  buildSeoContentFlow,
  buildVideoFlow,
} from "./flow-builders";
import type { WorkflowEdgeRecord, WorkflowNodeRecord } from "@/types";

export interface ComposedFlow {
  name: string;
  description: string;
  folder: string;
  summary: string;
  graph: { nodes: WorkflowNodeRecord[]; edges: WorkflowEdgeRecord[] };
}

interface Intent {
  match: (prompt: string) => boolean;
  build: () => ComposedFlow;
}

const INTENTS: Intent[] = [
  {
    match: (p) => /\b(seo|keyword|rank|article|search engine)\b/.test(p),
    build: () => ({
      name: "AI-Generated SEO Workflow",
      description: "Research keywords, draft a brief, generate an article, and publish after approval.",
      folder: "SEO",
      summary:
        "I built an SEO content workflow: Manual Trigger → Keyword Research → SEO Strategist → Content Brief → Article Generator → Human Approval → Publish to WordPress.",
      graph: buildSeoContentFlow(),
    }),
  },
  {
    match: (p) => /\b(video|launch video|voiceover|script)\b/.test(p),
    build: () => ({
      name: "AI-Generated Video Workflow",
      description: "Research, script, generate imagery/voice, and render a short product video.",
      folder: "Media",
      summary:
        "I built a video production workflow: Product Input → Research Agent → Script Agent → Image Generator → Voice Generator → Video Generator → Approval.",
      graph: buildVideoFlow(),
    }),
  },
  {
    match: (p) => /\b(meta ads|campaign|ad|marketing)\b/.test(p),
    build: () => ({
      name: "AI-Generated Marketing Workflow",
      description: "Draft a campaign brief, generate creative and copy, and launch on Meta Ads after approval.",
      folder: "Marketing",
      summary:
        "I built a marketing workflow: Campaign Brief → Audience Research → Creative Agent → Copy Generator → Approval → Meta Ads.",
      graph: buildMarketingFlow(),
    }),
  },
  {
    match: (p) => /\b(douyin|wechat|xiaohongshu|china|weibo)\b/.test(p),
    build: () => ({
      name: "AI-Generated China Workflow",
      description: "Localize content and route it to WeChat, Douyin, or Xiaohongshu after approval.",
      folder: "China",
      summary:
        "I built a China market workflow: Product Input → Localization Agent → Human Approval → Router → WeChat / Douyin / Xiaohongshu.",
      graph: buildChinaFlow(),
    }),
  },
  {
    match: (p) => /\b(repository|repo|github|pull request|pr|code review)\b/.test(p),
    build: () => ({
      name: "AI-Generated Developer Workflow",
      description: "Run a developer agent against a repository event, test, and open a reviewed pull request.",
      folder: "Developer",
      summary:
        "I built a developer workflow: GitHub Trigger → Developer Agent → Tests → QA Agent → Human Review → Create Pull Request.",
      graph: buildDeveloperFlow(),
    }),
  },
];

const FALLBACK: Intent = {
  match: () => true,
  build: () => ({
    name: "AI-Generated SEO Workflow",
    description: "A starting point — refine this workflow or describe what you want in more detail.",
    folder: "SEO",
    summary:
      "I wasn't sure exactly what you meant, so I started with an SEO content workflow as a base — edit it or try a more specific prompt (e.g. \"Create a product launch video\").",
    graph: buildSeoContentFlow(),
  }),
};

export function classifyPrompt(prompt: string): ComposedFlow {
  const normalized = prompt.toLowerCase();
  const intent = INTENTS.find((candidate) => candidate.match(normalized)) ?? FALLBACK;
  return intent.build();
}
