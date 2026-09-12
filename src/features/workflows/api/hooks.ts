"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api/client";
import { queryKeys } from "@/lib/query/keys";
import type { WorkflowRecord } from "@/types";

export function useWorkflows() {
  return useQuery({ queryKey: queryKeys.workflows, queryFn: () => api.listWorkflows() });
}

export function useWorkflow(id: string) {
  return useQuery({
    queryKey: queryKeys.workflow(id),
    queryFn: () => api.getWorkflow(id),
    enabled: Boolean(id),
  });
}

export function useNodeDefinitions() {
  return useQuery({ queryKey: queryKeys.nodeDefinitions, queryFn: () => api.listNodeDefinitions() });
}

export function useCreateWorkflow() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (name?: string) => api.createWorkflow(name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.workflows });
    },
  });
}

export function useSaveWorkflow() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (workflow: WorkflowRecord) => api.saveWorkflow(workflow),
    onSuccess: (workflow) => {
      queryClient.setQueryData(queryKeys.workflow(workflow.id), workflow);
      queryClient.invalidateQueries({ queryKey: queryKeys.workflows });
    },
  });
}

export function useRunWorkflow() {
  return useMutation({
    mutationFn: (id: string) => api.runWorkflow(id),
  });
}

export function useComposeFlow() {
  return useMutation({
    mutationFn: (prompt: string) => api.composeFlow(prompt),
  });
}

export function useDuplicateWorkflow() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.duplicateWorkflow(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.workflows });
    },
  });
}

export function useArchiveWorkflow() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.archiveWorkflow(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.workflows });
    },
  });
}

export function useDeleteWorkflow() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.deleteWorkflow(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.workflows });
    },
  });
}

export function useWorkflowVersions(id: string) {
  return useQuery({
    queryKey: queryKeys.workflowVersions(id),
    queryFn: () => api.listWorkflowVersions(id),
    enabled: Boolean(id),
  });
}

export function useRestoreWorkflowVersion(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (version: number) => api.restoreWorkflowVersion(id, version),
    onSuccess: (workflow) => {
      queryClient.setQueryData(queryKeys.workflow(workflow.id), workflow);
      queryClient.invalidateQueries({ queryKey: queryKeys.workflowVersions(id) });
    },
  });
}
