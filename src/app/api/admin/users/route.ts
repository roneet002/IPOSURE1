import { withApi, idempotent } from "@/lib/api-helpers";
import { NextRequest } from "next/server";
import { hashPassword } from "@/lib/password";
import { fail, ok, readBody, requireAuth } from "@/lib/api-helpers";
import { query, queryOne, execute } from "@/lib/db";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

// superadmin only — user management
async function GET_handler() {
  const auth = await requireAuth({ minRole: "superadmin" });
  if (auth.error) return fail(auth.error, auth.status);
  const rows = await query(
    `SELECT id, name, email, role, status, created_at FROM users ORDER BY id`
  );
  return ok(rows);
}

async function POST_handler(req: NextRequest) {
  const auth = await requireAuth({ minRole: "superadmin" });
  if (auth.error) return fail(auth.error, auth.status);
  let body: Record<string, unknown>;
  try {
    body = await readBody(req);
  } catch {
    return fail("Invalid JSON body");
  }
  const name = String(body.name ?? "").trim();
  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");
  const role = ["superadmin", "admin", "editor"].includes(String(body.role))
    ? String(body.role)
    : "editor";
  if (!name || !email) return fail("Name and email are required");
  if (password.length < 8) return fail("Password must be at least 8 characters");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail("Enter a valid email");
  const exists = await queryOne(`SELECT id FROM users WHERE email=:e`, { e: email });
  if (exists) return fail("A user with this email already exists", 409);
  const hash = await hashPassword(password);
  const res = await execute(
    `INSERT INTO users (name, email, password_hash, role) VALUES (:n,:e,:h,:r)`,
    { n: name, e: email, h: hash, r: role }
  );
  return ok({ id: Number(res.insertId) }, { status: 201 });
}
export const GET = () => withApi(undefined, "GET", GET_handler);
export const POST = (...args: Parameters<typeof POST_handler>) => withApi(args[0], "POST", () => idempotent(args[0] as NextRequest, () => POST_handler(...args)));
