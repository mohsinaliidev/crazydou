"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api/client";
import { queryKeys } from "@/lib/query/keys";

export function useMarketingWorkspace() {
  return useQuery({
    queryKey: queryKeys.marketingWorkspace,
    queryFn: () => api.getMarketingWorkspace(),
  });
}
