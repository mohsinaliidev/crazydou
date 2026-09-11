import { AGENTS } from "@/lib/mock/agents";
import { CONNECTIONS } from "@/lib/mock/connections";
import { CONNECTORS } from "@/lib/mock/connectors";
import { MODELS } from "@/lib/mock/models";
import { NODE_DEFINITIONS } from "@/lib/mock/node-definitions";
import { RUNS } from "@/lib/mock/runs";
import { WORKFLOWS, getWorkflow } from "@/lib/mock/workflows";
import { classifyPrompt } from "@/features/workflows/engine/assistant";
import type { WorkflowRecord } from "@/types";
import type { CrazydouApiAdapter } from "./adapter";

function delay<T>(value: T, ms = 220): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms));
}

/** In-memory mutable copy so edits in the editor persist for the session. */
const workflowStore = new Map<string, WorkflowRecord>(
  WORKFLOWS.map((workflow) => [workflow.id, workflow]),
);

export const mockAdapter: CrazydouApiAdapter = {
  async listNodeDefinitions() {
    return delay(NODE_DEFINITIONS);
  },

  async listWorkflows() {
    return delay(Array.from(workflowStore.values()));
  },

  async getWorkflow(id) {
    return delay(workflowStore.get(id) ?? getWorkflow(id) ?? null);
  },

  async createWorkflow(name) {
    const id = `wf-${Date.now()}`;
    const workflow: WorkflowRecord = {
      id,
      name: name?.trim() || "Untitled Automation",
      description: "",
      status: "draft",
      folder: "Unsorted",
      owner: "Abdullah Azam",
      updatedAt: new Date().toISOString(),
      nodeCount: 0,
      version: 1,
      nodes: [],
      edges: [],
    };
    workflowStore.set(id, workflow);
    return delay(workflow, 150);
  },

  async saveWorkflow(workflow) {
    const next: WorkflowRecord = { ...workflow, version: workflow.version + 1 };
    workflowStore.set(workflow.id, next);
    return delay(next, 120);
  },

  async runWorkflow(id) {
    return delay({ runId: `run-${id}-${Date.now()}` }, 120);
  },

  async listAgents() {
    return delay(AGENTS);
  },

  async listModels() {
    return delay(MODELS);
  },

  async listConnectors() {
    return delay(CONNECTORS);
  },

  async listConnections() {
    return delay(CONNECTIONS);
  },

  async listRuns() {
    return delay(RUNS);
  },

  async getRun(id) {
    return delay(RUNS.find((run) => run.id === id) ?? null);
  },

  async composeFlow(prompt) {
    const result = classifyPrompt(prompt);
    const id = `wf-generated-${Date.now()}`;
    const workflow: WorkflowRecord = {
      id,
      name: result.name,
      description: result.description,
      status: "draft",
      folder: result.folder,
      owner: "Crazydou AI",
      updatedAt: new Date().toISOString(),
      nodeCount: result.graph.nodes.length,
      version: 1,
      nodes: result.graph.nodes,
      edges: result.graph.edges,
    };
    workflowStore.set(id, workflow);
    return delay({ workflowId: id, summary: result.summary }, 400);
  },
};
