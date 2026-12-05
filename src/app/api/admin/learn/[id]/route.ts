import { NextRequest } from "next/server";
import { fail, ok, readBody, requireAuth } from "@/lib/api-helpers";
import { query } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function PUT(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireAuth({});
  if (auth.error) return fail(auth.error, auth.status);
  const { id } = await ctx.params;
  let body: Record<string, unknown>;
  try {
    body = await readBody(req);
  } catch {
    return fail("Invalid JSON body");
  }
  const title = String(body.title ?? "").trim();
  if (!title) return fail("Title is required");
  await query(
    `UPDATE learn SET type=:t, title=:ti, content=:c, sort_order=:o, status=:st WHERE id=:id`,
    {
      id: Number(id),
      t: String(body.type) === "gmp-guide" ? "gmp-guide" : "basics",
      ti: title,
      c: String(body.content ?? "").trim() || null,
      o: Number(body.sort_order ?? 0),
      st: body.status === 0 ? 0 : 1,
    }
  );
  return ok({ saved: true });
}

export async function DELETE(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireAuth({ delete: true });
  if (auth.error) return fail(auth.error, auth.status);
  const { id } = await ctx.params;
  await query(`DELETE FROM learn WHERE id=:id`, { id: Number(id) });
  return ok({ deleted: true });
}
