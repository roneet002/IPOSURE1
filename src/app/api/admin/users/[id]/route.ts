import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { fail, ok, readBody, requireAuth } from "@/lib/api-helpers";
import { query, queryOne } from "@/lib/db";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function PUT(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireAuth({ minRole: "superadmin" });
  if (auth.error) return fail(auth.error, auth.status);
  const { id } = await ctx.params;
  const userId = Number(id);
  const target = await queryOne(`SELECT id, role FROM users WHERE id=:id`, { id: userId });
  if (!target) return fail("User not found", 404);

  // A superadmin cannot demote/disable their own account
  const me = await getSession();
  if (me && me.id === userId) {
    return fail("You cannot modify your own account here", 400);
  }

  let body: Record<string, unknown>;
  try {
    body = await readBody(req);
  } catch {
    return fail("Invalid JSON body");
  }
  const name = String(body.name ?? "").trim();
  const role = ["superadmin", "admin", "editor"].includes(String(body.role))
    ? String(body.role)
    : undefined;
  await query(
    `UPDATE users SET name=:name, role=:role, status=:status WHERE id=:id`,
    {
      id: userId,
      name: name || "User",
      role: role ?? String(target.role),
      status: body.status === 0 ? 0 : 1,
    }
  );
  if (body.password && String(body.password).length >= 8) {
    const hash = await bcrypt.hash(String(body.password), 10);
    await query(`UPDATE users SET password_hash=:h WHERE id=:id`, { id: userId, h: hash });
  }
  return ok({ saved: true });
}

export async function DELETE(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireAuth({ minRole: "superadmin" });
  if (auth.error) return fail(auth.error, auth.status);
  const { id } = await ctx.params;
  const userId = Number(id);
  const me = await getSession();
  if (me && me.id === userId) return fail("You cannot delete your own account", 400);
  await query(`DELETE FROM users WHERE id=:id`, { id: userId });
  return ok({ deleted: true });
}
