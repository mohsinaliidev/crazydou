import { apiRequest } from "./api-client";

export const analyticsService = {
  dashboard: () => apiRequest("/dashboard"),
  usage: () => apiRequest("/billing/usage"),
  summary: () => apiRequest("/analytics"),
};
