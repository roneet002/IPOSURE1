import { withApi } from "@/lib/api-helpers";
import { NextRequest } from "next/server";
import { fail, ok, readBody, requireAuth } from "@/lib/api-helpers";
import { query } from "@/lib/db";

export const dynamic = "force-dynamic";

async function PUT_handler(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireAuth({});
  if (auth.error) return fail(auth.error, auth.status);
  const { id } = await ctx.params;
  let body: Record<string, unknown>;
  try {
    body = await readBody(req);
  } catch {
    return fail("Invalid JSON body");
  }
  const term = String(body.term ?? "").trim();
  if (!term) return fail("Term is required");
  await query(
    `UPDATE glossary SET term=:t, definition=:d, grp=:g, sort_order=:o, status=:st WHERE id=:id`,
    {
      id: Number(id),
      t: term,
      d: String(body.definition ?? "").trim(),
      g: String(body.grp ?? "").trim() || null,
      o: Number(body.sort_order ?? 0),
      st: body.status === 0 ? 0 : 1,
    }
  );
  return ok({ saved: true });
}

async function DELETE_handler(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireAuth({ delete: true });
  if (auth.error) return fail(auth.error, auth.status);
  const { id } = await ctx.params;
  await query(`DELETE FROM glossary WHERE id=:id`, { id: Number(id) });
  return ok({ deleted: true });
}
export const PUT = (...args: Parameters<typeof PUT_handler>) => withApi(args[0], "PUT", () => PUT_handler(...args));
export const DELETE = (...args: Parameters<typeof DELETE_handler>) => withApi(args[0], "DELETE", () => DELETE_handler(...args));
