export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? "/api/v1").replace(/\/$/, "");

import type { User } from "../types";
export type { User, Post, Page } from "../types";

type ApiErrorPayload = { detail?: unknown; message?: unknown };

export const tokenStore = {
  get: (): string | null => window.localStorage.getItem("access_token"),
  set: (value: string): void => window.localStorage.setItem("access_token", value),
  clear: (): void => window.localStorage.removeItem("access_token"),
};

function getErrorMessage(payload: ApiErrorPayload, fallback: string): string {
  const detail = payload.detail ?? payload.message;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    const messages = detail.flatMap((item: unknown) => {
      if (typeof item === "object" && item !== null && "msg" in item) {
        const message = item.msg;
        return typeof message === "string" ? [message] : [];
      }
      return [];
    });
    if (messages.length) return messages.join(", ");
  }
  return fallback;
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  const token = tokenStore.get();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (options.body && !(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
    credentials: "same-origin",
  });

  if (response.status === 204) return undefined as T;

  const contentType = response.headers.get("content-type") ?? "";
  const payload: unknown = contentType.includes("application/json")
    ? await response.json().catch(() => ({}))
    : await response.text().then((message) => ({ message })).catch(() => ({}));

  if (!response.ok) {
    const errorPayload = typeof payload === "object" && payload !== null
      ? payload as ApiErrorPayload
      : {};
    throw new Error(getErrorMessage(errorPayload, `Request failed (${response.status})`));
  }

  return payload as T;
}

export async function login(email: string, password: string): Promise<User> {
  const body = new URLSearchParams({ username: email, password });
  const result = await api<{ access_token: string }>("/users/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  tokenStore.set(result.access_token);
  return api<User>("/users/me");
}

export function dateLabel(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(date);
}
