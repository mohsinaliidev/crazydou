import {
  buildChinaFlow,
  buildDeveloperFlow,
  buildLeadQualificationFlow,
  buildMarketingFlow,
  buildSeoContentFlow,
  buildVideoFlow,
} from "@/features/workflows/engine/flow-builders";
import type { WorkflowRecord } from "@/types";

function toWorkflow(
  base: Omit<WorkflowRecord, "nodes" | "edges" | "nodeCount" | "version">,
  graph: { nodes: WorkflowRecord["nodes"]; edges: WorkflowRecord["edges"] },
): WorkflowRecord {
  return {
    ...base,
    nodes: graph.nodes,
    edges: graph.edges,
    nodeCount: graph.nodes.length,
    version: 1,
  };
}

export const WORKFLOWS: WorkflowRecord[] = [
  toWorkflow(
    {
      id: "wf-seo-content-engine",
      name: "SEO Content Engine",
      description: "Research keywords, draft a brief, generate an article, and publish after approval.",
      status: "active",
      folder: "SEO",
      owner: "Abdullah Azam",
      updatedAt: "2026-09-10T09:00:00Z",
      lastRunStatus: "success",
    },
    buildSeoContentFlow(),
  ),
  toWorkflow(
    {
      id: "wf-lead-qualification",
      name: "Lead Qualification",
      description: "Enrich and classify inbound leads, then notify sales for hot leads.",
      status: "active",
      folder: "Marketing",
      owner: "Abdullah Azam",
      updatedAt: "2026-09-09T15:30:00Z",
      lastRunStatus: "success",
    },
    buildLeadQualificationFlow(),
  ),
  toWorkflow(
    {
      id: "wf-product-video-generator",
      name: "Product Video Generator",
      description: "Turn a product brief into a scripted, voiced, and rendered short video.",
      status: "draft",
      folder: "Media",
      owner: "Abdullah Azam",
      updatedAt: "2026-09-08T12:00:00Z",
    },
    buildVideoFlow(),
  ),
  toWorkflow(
    {
      id: "wf-meta-ads-optimizer",
      name: "Meta Ads Optimizer",
      description: "Draft creative and copy, route for approval, and launch a Meta Ads campaign.",
      status: "active",
      folder: "Marketing",
      owner: "Abdullah Azam",
      updatedAt: "2026-09-07T08:45:00Z",
      lastRunStatus: "warning",
    },
    buildMarketingFlow(),
  ),
  toWorkflow(
    {
      id: "wf-china-social-publisher",
      name: "China Social Publisher",
      description: "Localize content and route it to WeChat, Douyin, or Xiaohongshu after approval.",
      status: "draft",
      folder: "China",
      owner: "Abdullah Azam",
      updatedAt: "2026-09-06T10:15:00Z",
    },
    buildChinaFlow(),
  ),
  toWorkflow(
    {
      id: "wf-repository-qa",
      name: "Repository QA Agent",
      description: "Run a developer agent against a GitHub issue, test, and open a reviewed PR.",
      status: "active",
      folder: "Developer",
      owner: "Abdullah Azam",
      updatedAt: "2026-09-05T17:00:00Z",
      lastRunStatus: "error",
    },
    buildDeveloperFlow(),
  ),
];

export function getWorkflow(id: string): WorkflowRecord | undefined {
  return WORKFLOWS.find((workflow) => workflow.id === id);
}
