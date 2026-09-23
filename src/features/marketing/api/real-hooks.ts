"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

/**
 * Real fetch calls against this app's own /api/content and
 * /api/competitor-analysis route handlers — a second, independent real
 * backend alongside the SEO one (src/features/seo/api), not part of
 * CrazydouApiAdapter for the same reason: that interface models the
 * separate mock workflow/agent system.
 */

export interface Caption {
  id: string;
  text: string;
  hashtags: string[];
}

export interface ContentItem {
  id: string;
  status: "DRAFT" | "PENDING_REVIEW" | "APPROVED" | "SCHEDULED" | "PUBLISHED" | "FAILED";
  captions: Caption[];
}

export interface CompetitorAnalysis {
  id: string;
  brandName: string;
  platform: "FACEBOOK" | "INSTAGRAM" | "LINKEDIN" | "TIKTOK";
  followers: number;
  engagement: string;
  analyzedAt: string;
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `Request failed: ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

const keys = {
  content: (id: string) => ["marketing", "content", id] as const,
  competitors: ["marketing", "competitors"] as const,
};

export function useGenerateCaption() {
  return useMutation({
    mutationFn: (prompt: string) =>
      request<{ content: ContentItem }>("/api/content", {
        method: "POST",
        body: JSON.stringify({ type: "CAPTION", prompt }),
      }).then((r) => r.content),
  });
}

/** Polls a just-created content item until the worker has generated its caption. */
export function useContentItem(id: string | null) {
  return useQuery({
    queryKey: keys.content(id ?? ""),
    queryFn: () => request<{ content: ContentItem }>(`/api/content/${id}`).then((r) => r.content),
    enabled: Boolean(id),
    refetchInterval: (query) =>
      query.state.data?.status === "PENDING_REVIEW" || query.state.data?.status === "FAILED"
        ? false
        : 1500,
  });
}

export function useCompetitors() {
  return useQuery({
    queryKey: keys.competitors,
    queryFn: () =>
      request<{ competitors: CompetitorAnalysis[] }>("/api/competitor-analysis").then(
        (r) => r.competitors
      ),
  });
}

export function useAddCompetitor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { brandName: string; platform: CompetitorAnalysis["platform"] }) =>
      request<{ competitor: CompetitorAnalysis }>("/api/competitor-analysis", {
        method: "POST",
        body: JSON.stringify(input),
      }).then((r) => r.competitor),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: keys.competitors }),
  });
}

export function useRemoveCompetitor() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => request<void>(`/api/competitor-analysis/${id}`, { method: "DELETE" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: keys.competitors }),
  });
}
