"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api/client";
import { queryKeys } from "@/lib/query/keys";

export function useAgents() {
  return useQuery({ queryKey: queryKeys.agents, queryFn: () => api.listAgents() });
}

export function useModels() {
  return useQuery({ queryKey: queryKeys.models, queryFn: () => api.listModels() });
}
