import type { WorkflowNodeData } from "./node";

export type WorkflowStatus = "draft" | "active" | "inactive" | "archived";

export interface WorkflowEdgeRecord {
  id: string;
  source: string;
  target: string;
  label?: string;
  sourceHandle?: string;
  targetHandle?: string;
}

export interface WorkflowNodeRecord {
  id: string;
  type: string;
  position: { x: number; y: number };
  data: WorkflowNodeData;
}

export interface WorkflowSummary {
  id: string;
  name: string;
  description: string;
  status: WorkflowStatus;
  folder: string;
  owner: string;
  nodeCount: number;
  updatedAt: string;
  lastRunStatus?: string;
}

export interface WorkflowRecord extends WorkflowSummary {
  nodes: WorkflowNodeRecord[];
  edges: WorkflowEdgeRecord[];
  version: number;
}
