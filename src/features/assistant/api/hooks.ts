"use client";

import { useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api/client";

export function useSendAssistantMessage() {
  return useMutation({
    mutationFn: (message: string) => api.sendAssistantMessage(message),
  });
}
