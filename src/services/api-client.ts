import { API_BASE_URL } from "@/lib/config";

export interface AuthSession {
  accessToken: string;
  refreshToken: string;
}

const ACCESS_TOKEN_KEY = "crazydou.accessToken";
const REFRESH_TOKEN_KEY = "crazydou.refreshToken";

function isBrowser() {
  return typeof window !== "undefined";
}

export function getAccessToken() {
  return isBrowser() ? window.localStorage.getItem(ACCESS_TOKEN_KEY) : null;
}

export function setSession(session: AuthSession) {
  if (!isBrowser()) return;
  window.localStorage.setItem(ACCESS_TOKEN_KEY, session.accessToken);
  window.localStorage.setItem(REFRESH_TOKEN_KEY, session.refreshToken);
}

export function clearSession() {
  if (!isBrowser()) return;
  window.localStorage.removeItem(ACCESS_TOKEN_KEY);
  window.localStorage.removeItem(REFRESH_TOKEN_KEY);
}

async function ensureDevSession() {
  if (getAccessToken() || process.env.NODE_ENV === "production") return;
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: process.env.NEXT_PUBLIC_DEV_LOGIN_EMAIL ?? "owner@crazydou.local",
      password: process.env.NEXT_PUBLIC_DEV_LOGIN_PASSWORD ?? "Crazydou123!",
    }),
  });
  if (!response.ok) return;
  const data = await response.json() as AuthSession;
  setSession(data);
}

type ApiRequestInit = RequestInit & { requireAuth?: boolean };

export async function apiRequest<T>(path: string, init: ApiRequestInit = {}): Promise<T> {
  if (init.requireAuth !== false) await ensureDevSession();
  const headers = new Headers(init.headers);
  if (!headers.has("Content-Type") && !(init.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }
  const accessToken = getAccessToken();
  if (accessToken) headers.set("Authorization", `Bearer ${accessToken}`);

  const requestInit = { ...init };
  delete requestInit.requireAuth;
  const response = await fetch(`${API_BASE_URL}${path}`, { ...requestInit, headers });
  if (!response.ok) {
    const payload = await response.json().catch(() => null) as { error?: { message?: string } } | null;
    throw new Error(payload?.error?.message ?? `API request failed with ${response.status}`);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}
