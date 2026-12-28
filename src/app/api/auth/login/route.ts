import { withApi } from "@/lib/api-helpers";
import { NextRequest } from "next/server";
import { fail, ok, readBody } from "@/lib/api-helpers";
import { queryOne, execute } from "@/lib/db";
import { signSession, authCookieOptions } from "@/lib/auth";
import { verifyPassword, needsUpgrade, hashPassword } from "@/lib/password";
import { logger } from "@/lib/logger";
import type { Role } from "@/lib/auth";

export const dynamic = "force-dynamic";

async function POST_handler(req: NextRequest) {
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
  const match = await verifyPassword(password, row.password_hash);
  if (!match) {
    logger.warn("login failed", { email });
    return fail("Invalid email or password", 401);
  }

  // Transparent upgrade: legacy bcrypt hashes become Argon2id on next login
  if (needsUpgrade(row.password_hash)) {
    try {
      await execute(`UPDATE users SET password_hash=:hash WHERE id=:id`, {
        hash: await hashPassword(password),
        id: row.id,
      });
      logger.info("password hash upgraded to argon2id", { userId: row.id });
    } catch {
      /* upgrade is best-effort — login still succeeds */
    }
  }

  const user = { id: row.id, name: row.name, email: row.email, role: row.role };
  const token = await signSession(user);

  const res = ok({ user });
  res.cookies.set("moneynaama_token", token, authCookieOptions());
  return res;
}
export const POST = (...args: Parameters<typeof POST_handler>) => withApi(args[0], "POST", () => POST_handler(...args));
