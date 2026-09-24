import { apiRequest, clearSession, setSession, type AuthSession } from "./api-client";

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput extends LoginInput {
  name: string;
  organizationName?: string;
}

export const authService = {
  async login(input: LoginInput) {
    const session = await apiRequest<AuthSession>("/auth/login", { method: "POST", body: JSON.stringify(input), requireAuth: false });
    setSession(session);
    return session;
  },
  async register(input: RegisterInput) {
    const session = await apiRequest<AuthSession>("/auth/register", { method: "POST", body: JSON.stringify(input), requireAuth: false });
    setSession(session);
    return session;
  },
  async logout(refreshToken?: string) {
    await apiRequest<void>("/auth/logout", { method: "POST", body: JSON.stringify({ refreshToken }) });
    clearSession();
  },
  me: () => apiRequest("/auth/me"),
};
