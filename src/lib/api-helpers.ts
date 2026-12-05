import { NextRequest, NextResponse } from "next/server";
import { getSession, hasRole, type Role, type SessionUser } from "./auth";

export function ok(data: unknown, init?: ResponseInit) {
  return NextResponse.json(data, init);
}

export function fail(message: string, status = 400, extra?: Record<string, unknown>) {
  return NextResponse.json({ error: message, ...extra }, { status });
}

export async function readBody<T = Record<string, unknown>>(req: NextRequest): Promise<T> {
  try {
    return (await req.json()) as T;
  } catch {
    throw new Error("Invalid JSON body");
  }
}

/**
 * Auth guard for admin APIs.
 * - minRole: minimum role required for the route (default editor)
 * - write: true for POST/PUT, false for GET
 * - delete: DELETE is admin+ only (editors cannot delete)
 * Returns a discriminated union: use `if (auth.error) return fail(auth.error, auth.status);`
 */
export type AuthResult =
  | { error: null; user: SessionUser }
  | { error: string; status: number };

export async function requireAuth(opts: {
  minRole?: Role;
  delete?: boolean;
}): Promise<AuthResult> {
  const user = await getSession();
  const min = opts.minRole ?? "editor";
  if (!user) return { error: "Not authenticated", status: 401 };
  if (!hasRole(user, min)) return { error: "Forbidden: insufficient role", status: 403 };
  if (opts.delete && user.role === "editor") {
    return { error: "Editors cannot delete items — contact an admin", status: 403 };
  }
  return { error: null, user };
}
