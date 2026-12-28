import { NextRequest, NextResponse } from "next/server";
import { getSession, hasRole, type Role, type SessionUser } from "./auth";
import { recordRequest } from "./metrics";
import { logger } from "./logger";
import { idempotencyGet, idempotencySet } from "./idempotency";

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

/**
 * Global API route wrapper (applied to every route handler export):
 * - records request latency into the in-process p95 metrics ring
 * - correlates the middleware request-id into structured error logs
 * - converts uncaught throws into a clean 500 JSON instead of an HTML error
 */
/** Minimal request shape so both NextRequest and plain Request handlers work. */
type ApiReq = { url: string; headers: Headers; nextUrl?: { pathname: string } };

export async function withApi(
  req: ApiReq | undefined,
  method: string,
  fn: () => Promise<Response>
): Promise<Response> {
  const t0 = performance.now();
  const id = req
    ? req.headers.get("x-request-id-internal") || req.headers.get("x-request-id") || ""
    : "";
  const path = req ? req.nextUrl?.pathname ?? new URL(req.url).pathname : "unknown";
  try {
    const res = await fn();
    recordRequest(method, path, res.status, performance.now() - t0);
    if (id) res.headers.set("X-Request-Id", id);
    return res;
  } catch (e) {
    recordRequest(method, path, 500, performance.now() - t0);
    logger.error("api unhandled error", { method, path, id, err: String(e) });
    const res = NextResponse.json({ error: "Internal server error" }, { status: 500 });
    if (id) res.headers.set("X-Request-Id", id);
    return res;
  }
}

/**
 * Idempotency-Key support for mutating calls: a retry with the same key
 * replays the first stored response instead of duplicating the write.
 * Usage: `export const POST = (...a) => withApi(a[0], "POST", () => idempotent(a[0], () => postImpl(...a)))`
 */
export async function idempotent(req: NextRequest, fn: () => Promise<Response>): Promise<Response> {
  const key = req.headers.get("idempotency-key");
  if (!key) return fn();
  const scoped = `${req.method}:${req.nextUrl.pathname}:${key}`;
  const hit = idempotencyGet(scoped);
  if (hit) {
    logger.info("idempotency replay", { key: scoped });
    return NextResponse.json(hit.body, {
      status: hit.status,
      headers: { "Idempotency-Replayed": "1" },
    });
  }
  const res = await fn();
  try {
    const body = await res.clone().json();
    idempotencySet(scoped, res.status, body);
  } catch {
    /* non-JSON response — skip caching */
  }
  return res;
}
