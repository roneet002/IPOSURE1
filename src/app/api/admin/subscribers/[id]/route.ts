import { withApi } from "@/lib/api-helpers";
import { NextRequest } from "next/server";
import { fail, ok, requireAuth } from "@/lib/api-helpers";
import { query } from "@/lib/db";

export const dynamic = "force-dynamic";

async function DELETE_handler(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireAuth({ delete: true });
  if (auth.error) return fail(auth.error, auth.status);
  const { id } = await ctx.params;
  await query(`DELETE FROM subscribers WHERE id=:id`, { id: Number(id) });
  return ok({ deleted: true });
}
export const DELETE = (...args: Parameters<typeof DELETE_handler>) => withApi(args[0], "DELETE", () => DELETE_handler(...args));
