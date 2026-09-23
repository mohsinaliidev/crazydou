"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { seoApi } from "./client";

const keys = {
  websites: ["seo", "websites"] as const,
  summary: (id: string) => ["seo", "websites", id, "summary"] as const,
  audits: (id: string) => ["seo", "websites", id, "audits"] as const,
  audit: (websiteId: string, auditId: string) =>
    ["seo", "websites", websiteId, "audits", auditId] as const,
  keywords: (id: string) => ["seo", "websites", id, "keywords"] as const,
  clusters: (id: string) => ["seo", "websites", id, "clusters"] as const,
  pages: (id: string) => ["seo", "websites", id, "pages"] as const,
};

export function useWebsites() {
  return useQuery({ queryKey: keys.websites, queryFn: seoApi.listWebsites });
}

export function useCreateWebsite() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (domainUrl: string) => seoApi.createWebsite(domainUrl),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: keys.websites }),
  });
}

export function useWebsiteSummary(websiteId: string | null) {
  return useQuery({
    queryKey: keys.summary(websiteId ?? ""),
    queryFn: () => seoApi.getSummary(websiteId!),
    enabled: Boolean(websiteId),
  });
}

export function useAudits(websiteId: string | null) {
  return useQuery({
    queryKey: keys.audits(websiteId ?? ""),
    queryFn: () => seoApi.listAudits(websiteId!),
    enabled: Boolean(websiteId),
  });
}

export function useAudit(websiteId: string | null, auditId: string | null) {
  return useQuery({
    queryKey: keys.audit(websiteId ?? "", auditId ?? ""),
    queryFn: () => seoApi.getAudit(websiteId!, auditId!),
    enabled: Boolean(websiteId && auditId),
    // The audit runs asynchronously on the worker — poll while it's active.
    refetchInterval: (query) =>
      query.state.data?.status === "COMPLETED" || query.state.data?.status === "FAILED"
        ? false
        : 2000,
  });
}

export function useTriggerAudit(websiteId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => seoApi.triggerAudit(websiteId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: keys.audits(websiteId) });
      queryClient.invalidateQueries({ queryKey: keys.summary(websiteId) });
    },
  });
}

export function useKeywords(websiteId: string | null) {
  return useQuery({
    queryKey: keys.keywords(websiteId ?? ""),
    queryFn: () => seoApi.listKeywords(websiteId!),
    enabled: Boolean(websiteId),
  });
}

export function useExpandKeywords(websiteId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (seedKeyword: string) => seoApi.expandKeywords(websiteId, seedKeyword),
    onSuccess: () => {
      // Expansion runs on the worker; a short delay then refetch catches most of it.
      setTimeout(() => queryClient.invalidateQueries({ queryKey: keys.keywords(websiteId) }), 4000);
    },
  });
}

export function useClusters(websiteId: string | null) {
  return useQuery({
    queryKey: keys.clusters(websiteId ?? ""),
    queryFn: () => seoApi.listClusters(websiteId!),
    enabled: Boolean(websiteId),
  });
}

export function useRunClustering(websiteId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => seoApi.runClustering(websiteId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: keys.clusters(websiteId) }),
  });
}

export function usePages(websiteId: string | null) {
  return useQuery({
    queryKey: keys.pages(websiteId ?? ""),
    queryFn: () => seoApi.listPages(websiteId!),
    enabled: Boolean(websiteId),
  });
}

export function useOptimizeMeta(websiteId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => seoApi.optimizeMeta(websiteId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: keys.pages(websiteId) }),
  });
}
