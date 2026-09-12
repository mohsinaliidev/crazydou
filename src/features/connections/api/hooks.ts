"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api/client";
import { queryKeys } from "@/lib/query/keys";

export function useConnectors() {
  return useQuery({ queryKey: queryKeys.connectors, queryFn: () => api.listConnectors() });
}

export function useConnections() {
  return useQuery({ queryKey: queryKeys.connections, queryFn: () => api.listConnections() });
}

export function useTestConnection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.testConnection(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.connections });
    },
  });
}

export function useReconnectConnection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.reconnectConnection(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.connections });
    },
  });
}

export function useDeleteConnection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.deleteConnection(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.connections });
    },
  });
}
