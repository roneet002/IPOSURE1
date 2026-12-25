import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { fail, ok, readBody } from "@/lib/api-helpers";
import { queryOne } from "@/lib/db";
import { signSession, authCookieOptions } from "@/lib/auth";
import type { Role } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  let body: { email?: string; password?: string };
  try {
    body = await readBody(req);
  } catch {
    return fail("Invalid JSON body");
  }
  const email = (body.email ?? "").trim().toLowerCase();
  const password = body.password ?? "";
  if (!email || !password) return fail("Email and password are required");

  const row = await queryOne<{ id: number; name: string; email: string; password_hash: string; role: Role; status: number }>(
    `SELECT id, name, email, password_hash, role, status FROM users WHERE email=:email`,
    { email }
  );
  if (!row || row.status !== 1) return fail("Invalid email or password", 401);
  const match = await bcrypt.compare(password, row.password_hash);
  if (!match) return fail("Invalid email or password", 401);

  const user = { id: row.id, name: row.name, email: row.email, role: row.role };
  const token = await signSession(user);

  const res = ok({ user });
  res.cookies.set("moneynaama_token", token, authCookieOptions());
  return res;
}
