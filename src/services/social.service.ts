import { apiRequest } from "./api-client";

export const socialService = {
  accounts: () => apiRequest("/social/accounts"),
  connectAccount: (input: { platform: string; username: string; accountLabel: string }) =>
    apiRequest("/social/accounts", { method: "POST", body: JSON.stringify(input) }),
  disconnectAccount: (id: string) => apiRequest<void>(`/social/accounts/${id}`, { method: "DELETE" }),
  analytics: () => apiRequest("/social/analytics"),
  posts: () => apiRequest("/social/posts"),
  schedulePost: (input: Record<string, unknown>) => apiRequest("/social/posts", { method: "POST", body: JSON.stringify(input) }),
};
