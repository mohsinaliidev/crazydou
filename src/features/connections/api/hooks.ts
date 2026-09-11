"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api/client";
import { queryKeys } from "@/lib/query/keys";

export function useConnectors() {
  return useQuery({ queryKey: queryKeys.connectors, queryFn: () => api.listConnectors() });
}

export function useConnections() {
  return useQuery({ queryKey: queryKeys.connections, queryFn: () => api.listConnections() });
}
