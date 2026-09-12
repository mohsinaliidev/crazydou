"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api/client";
import { queryKeys } from "@/lib/query/keys";
import type { Agent } from "@/types";

export function useAgents() {
  return useQuery({ queryKey: queryKeys.agents, queryFn: () => api.listAgents() });
}

export function useAgent(id: string) {
  return useQuery({
    queryKey: queryKeys.agent(id),
    queryFn: () => api.getAgent(id),
    enabled: Boolean(id),
  });
}

export function useCreateAgent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api.createAgent(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.agents });
    },
  });
}

export function useUpdateAgent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (agent: Agent) => api.updateAgent(agent),
    onSuccess: (agent) => {
      queryClient.setQueryData(queryKeys.agent(agent.id), agent);
      queryClient.invalidateQueries({ queryKey: queryKeys.agents });
    },
  });
}

export function useSendAgentTestMessage(agentId: string) {
  return useMutation({
    mutationFn: (message: string) => api.sendAgentTestMessage(agentId, message),
  });
}

export function useModels() {
  return useQuery({ queryKey: queryKeys.models, queryFn: () => api.listModels() });
}
