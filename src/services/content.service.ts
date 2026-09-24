import { apiRequest } from "./api-client";

export const contentService = {
  list: () => apiRequest("/content"),
  generate: (input: { prompt: string; type?: string; model?: string }) => apiRequest("/content/generate", { method: "POST", body: JSON.stringify(input) }),
  update: (id: string, input: Record<string, unknown>) => apiRequest(`/content/${id}`, { method: "PATCH", body: JSON.stringify(input) }),
  delete: (id: string) => apiRequest<void>(`/content/${id}`, { method: "DELETE" }),
};
