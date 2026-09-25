"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { socialApi, type ContentStatus } from "./client";

const keys = {
  content: ["social", "content"] as const,
  campaigns: ["social", "campaigns"] as const,
};

export function useContentList() {
  return useQuery({
    queryKey: keys.content,
    queryFn: socialApi.listContent,
    // Generation runs on the worker — while anything is still DRAFT (just
    // submitted, not yet picked up) poll so the UI updates on its own.
    refetchInterval: (query) =>
      query.state.data?.some((item) => item.status === "DRAFT") ? 2000 : false,
  });
}

export function useCreateContent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: socialApi.createContent,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: keys.content }),
  });
}

export function useUpdateContentStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: ContentStatus }) =>
      socialApi.updateContent(id, { status }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: keys.content }),
  });
}

export function useDeleteContent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: socialApi.deleteContent,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: keys.content }),
  });
}

export function useCampaigns() {
  return useQuery({ queryKey: keys.campaigns, queryFn: socialApi.listCampaigns });
}

export function useCreateCampaign() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: socialApi.createCampaign,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: keys.campaigns }),
  });
}

export function useDeleteCampaign() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: socialApi.deleteCampaign,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: keys.campaigns }),
  });
}
