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
  const question = String(body.question ?? "").trim();
  if (!question) return fail("Question is required");
  await query(
    `UPDATE faqs SET question=:q, answer=:a, sort_order=:o, status=:s WHERE id=:id`,
    {
      id: Number(id),
      q: question,
      a: String(body.answer ?? "").trim(),
      o: Number(body.sort_order ?? 0),
      s: body.status === 0 ? 0 : 1,
    }
  );
  return ok({ saved: true });
}

export async function DELETE(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireAuth({ delete: true });
  if (auth.error) return fail(auth.error, auth.status);
  const { id } = await ctx.params;
  await query(`DELETE FROM faqs WHERE id=:id`, { id: Number(id) });
  return ok({ deleted: true });
}
