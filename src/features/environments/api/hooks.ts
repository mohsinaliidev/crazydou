"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api/client";
import { queryKeys } from "@/lib/query/keys";
import type { EnvironmentVariable } from "@/types";

export function useEnvironments() {
  return useQuery({ queryKey: queryKeys.environments, queryFn: () => api.listEnvironments() });
}

export function useUpsertEnvironmentVariable() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ envId, variable }: { envId: string; variable: EnvironmentVariable }) =>
      api.upsertEnvironmentVariable(envId, variable),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.environments });
    },
  });
}

export function useDeleteEnvironmentVariable() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ envId, key }: { envId: string; key: string }) => api.deleteEnvironmentVariable(envId, key),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.environments });
    },
  });
}
