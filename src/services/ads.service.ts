import { apiRequest } from "./api-client";

export const adsService = {
  accounts: () => apiRequest("/ads/accounts"),
  campaigns: () => apiRequest("/ads/campaigns"),
  analytics: () => apiRequest("/analytics"),
  recommendations: () => apiRequest("/ads/recommendations"),
};
