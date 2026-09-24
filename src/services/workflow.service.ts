import type { WorkflowRecord } from "@/types";
import { apiRequest } from "./api-client";

export const workflowService = {
  list: () => apiRequest<WorkflowRecord[]>("/workflows"),
  get: (id: string) => apiRequest<WorkflowRecord | null>(`/workflows/${id}`),
  create: (name?: string) => apiRequest<WorkflowRecord>("/workflows", { method: "POST", body: JSON.stringify({ name }) }),
  save: (workflow: WorkflowRecord) => apiRequest<WorkflowRecord>(`/workflows/${workflow.id}`, { method: "PUT", body: JSON.stringify(workflow) }),
  run: (id: string) => apiRequest<{ runId: string }>(`/workflows/${id}/run`, { method: "POST" }),
  duplicate: (id: string) => apiRequest<WorkflowRecord>(`/workflows/${id}/duplicate`, { method: "POST" }),
  archive: (id: string) => apiRequest<WorkflowRecord>(`/workflows/${id}/archive`, { method: "POST" }),
  delete: (id: string) => apiRequest<void>(`/workflows/${id}`, { method: "DELETE" }),
  versions: (id: string) => apiRequest(`/workflows/${id}/versions`),
  restoreVersion: (id: string, version: number) => apiRequest<WorkflowRecord>(`/workflows/${id}/versions/${version}/restore`, { method: "POST" }),
};
