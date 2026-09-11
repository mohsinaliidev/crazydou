import type { RunRecord } from "@/types";
import { WORKFLOWS } from "./workflows";

function nodeStates(workflowId: string, status: RunRecord["status"]): RunRecord["nodeStates"] {
  const workflow = WORKFLOWS.find((w) => w.id === workflowId);
  if (!workflow) return [];
  return workflow.nodes.map((node, index) => ({
    nodeId: node.id,
    status: status === "error" && index === workflow.nodes.length - 2 ? "error" : "success",
    durationMs: 400 + index * 120,
  }));
}

export const RUNS: RunRecord[] = [
  {
    id: "run-1",
    workflowId: "wf-seo-content-engine",
    workflowName: "SEO Content Engine",
    status: "success",
    trigger: "Manual",
    owner: "Abdullah Azam",
    startedAt: "2026-09-11T08:00:00Z",
    durationMs: 18200,
    nodeStates: nodeStates("wf-seo-content-engine", "success"),
  },
  {
    id: "run-2",
    workflowId: "wf-repository-qa",
    workflowName: "Repository QA Agent",
    status: "error",
    trigger: "GitHub push",
    owner: "Abdullah Azam",
    startedAt: "2026-09-11T06:40:00Z",
    durationMs: 9400,
    nodeStates: nodeStates("wf-repository-qa", "error"),
  },
  {
    id: "run-3",
    workflowId: "wf-meta-ads-optimizer",
    workflowName: "Meta Ads Optimizer",
    status: "warning",
    trigger: "Schedule",
    owner: "Abdullah Azam",
    startedAt: "2026-09-10T22:00:00Z",
    durationMs: 12100,
    nodeStates: nodeStates("wf-meta-ads-optimizer", "warning"),
  },
  {
    id: "run-4",
    workflowId: "wf-lead-qualification",
    workflowName: "Lead Qualification",
    status: "success",
    trigger: "Webhook",
    owner: "Abdullah Azam",
    startedAt: "2026-09-10T19:12:00Z",
    durationMs: 3400,
    nodeStates: nodeStates("wf-lead-qualification", "success"),
  },
  {
    id: "run-5",
    workflowId: "wf-seo-content-engine",
    workflowName: "SEO Content Engine",
    status: "running",
    trigger: "Manual",
    owner: "Abdullah Azam",
    startedAt: "2026-09-11T09:00:00Z",
    nodeStates: nodeStates("wf-seo-content-engine", "success").slice(0, 3),
  },
];
