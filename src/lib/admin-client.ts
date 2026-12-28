"use client";

import { useEffect, useState } from "react";

/**
 * Shared fetch wrapper for admin pages.
 * - JSON in/out, 401 → back to login
 * - Throws Error(data.error) on non-OK responses
 */
export async function apiFetch<T = unknown>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    // Client-side timeout: a hung server must not hang the admin UI forever
    signal: init?.signal ?? AbortSignal.timeout(20_000),
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
  });
  if (res.status === 401) {
    window.location.href = "/admin/login";
    throw new Error("Session expired — logging in again");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || "Something went wrong");
  }
  return data as T;
}

/** Current user's role (for hiding delete / admin-only UI from editors). */
export function useRole(): string | null {
  const [role, setRole] = useState<string | null>(null);
  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setRole(d?.user?.role ?? "editor"))
      .catch(() => setRole("editor"));
  }, []);
  return role;
}
