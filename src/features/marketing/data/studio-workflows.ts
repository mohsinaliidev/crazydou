import {
  buildChinaFlow,
  buildDeveloperFlow,
  buildLeadQualificationFlow,
  buildMarketingFlow,
  buildSeoContentFlow,
  buildVideoFlow,
} from "@/features/workflows/engine/flow-builders";
import { Building2, Calendar, Code2, Film, Search, Settings2, type LucideIcon } from "lucide-react";
import type { WorkflowEdgeRecord, WorkflowNodeRecord } from "@/types";

export interface StudioWorkflowShowcase {
  id: string;
  label: string;
  icon: LucideIcon;
  headline: string;
  description: string;
  graph: { nodes: WorkflowNodeRecord[]; edges: WorkflowEdgeRecord[] };
  studioHref: string;
}

/**
 * Reuses the same flow-builders the workflow editor and Crazydou AI use —
 * the marketing homepage shows real product graphs, not illustrations.
 */
export const STUDIO_WORKFLOW_SHOWCASES: StudioWorkflowShowcase[] = [
  {
    id: "seo",
    label: "SEO",
    icon: Search,
    headline: "SEO can research, create and publish content",
    description: "Turn keyword research into a reviewed, published article without leaving Crazydou.",
    graph: buildSeoContentFlow(),
    studioHref: "/seo",
  },
  {
    id: "marketing",
    label: "Marketing",
    icon: Calendar,
    headline: "Marketing can build and optimize campaigns",
    description: "Draft creative and copy, route for approval, and launch on Meta Ads.",
    graph: buildMarketingFlow(),
    studioHref: "/marketing",
  },
  {
    id: "developer",
    label: "Developer",
    icon: Code2,
    headline: "Developers can turn tasks into reviewed pull requests",
    description: "A developer agent implements a task, runs tests, and opens a PR for human review.",
    graph: buildDeveloperFlow(),
    studioHref: "/developer",
  },
  {
    id: "china",
    label: "China Market",
    icon: Building2,
    headline: "China teams can localize and route content",
    description: "Localize content once, then route it to WeChat, Douyin, or Xiaohongshu after approval.",
    graph: buildChinaFlow(),
    studioHref: "/china",
  },
  {
    id: "media",
    label: "Media",
    icon: Film,
    headline: "Creators can generate media pipelines",
    description: "From a product brief to a scripted, voiced, rendered short-form video.",
    graph: buildVideoFlow(),
    studioHref: "/media",
  },
  {
    id: "operations",
    label: "Operations",
    icon: Settings2,
    headline: "Operations can automate repetitive work",
    description: "Enrich and classify inbound leads, then notify the right team automatically.",
    graph: buildLeadQualificationFlow(),
    studioHref: "/automations",
  },
];
