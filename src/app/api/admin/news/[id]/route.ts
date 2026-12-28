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
  const title = String(body.title ?? "").trim();
  if (!title) return fail("Title is required");
  await query(
    `UPDATE news SET category=:category, title=:title, excerpt=:excerpt, content=:content,
       image_url=:image_url, published_at=:published_at, status=:status WHERE id=:id`,
    {
      id: Number(id),
      category: ["ipo", "finance", "market"].includes(String(body.category)) ? String(body.category) : "ipo",
      title,
      excerpt: String(body.excerpt ?? "").trim() || null,
      content: String(body.content ?? "").trim() || null,
      image_url: String(body.image_url ?? "").trim() || null,
      published_at: String(body.published_at ?? new Date().toISOString().slice(0, 19).replace("T", " ")),
      status: body.status === 0 ? 0 : 1,
    }
  );
  return ok({ saved: true });
}

async function DELETE_handler(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireAuth({ delete: true });
  if (auth.error) return fail(auth.error, auth.status);
  const { id } = await ctx.params;
  await query(`DELETE FROM news WHERE id=:id`, { id: Number(id) });
  return ok({ deleted: true });
}
export const PUT = (...args: Parameters<typeof PUT_handler>) => withApi(args[0], "PUT", () => PUT_handler(...args));
export const DELETE = (...args: Parameters<typeof DELETE_handler>) => withApi(args[0], "DELETE", () => DELETE_handler(...args));
