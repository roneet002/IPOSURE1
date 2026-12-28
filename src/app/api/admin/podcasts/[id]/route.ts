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
    `UPDATE podcasts SET episode_no=:no, title=:title, description=:desc, duration_min=:dur,
       published_on=:date, category=:cat, host=:host, audio_url=:audio, instagram_url=:instagram,
       youtube_url=:youtube, featured=:featured, status=:status WHERE id=:id`,
    {
      id: Number(id),
      no: Number(body.episode_no ?? 0),
      title,
      desc: String(body.description ?? "").trim() || null,
      dur: Number(body.duration_min ?? 0),
      date: String(body.published_on ?? new Date().toISOString().slice(0, 10)),
      cat: String(body.category ?? "").trim() || null,
      host: String(body.host ?? "").trim() || null,
      audio: String(body.audio_url ?? "").trim() || null,
      instagram: String(body.instagram_url ?? "").trim() || null,
      youtube: String(body.youtube_url ?? "").trim() || null,
      featured: body.featured ? 1 : 0,
      status: body.status === 0 ? 0 : 1,
    }
  );
  return ok({ saved: true });
}

async function DELETE_handler(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireAuth({ delete: true });
  if (auth.error) return fail(auth.error, auth.status);
  const { id } = await ctx.params;
  await query(`DELETE FROM podcasts WHERE id=:id`, { id: Number(id) });
  return ok({ deleted: true });
}
export const PUT = (...args: Parameters<typeof PUT_handler>) => withApi(args[0], "PUT", () => PUT_handler(...args));
export const DELETE = (...args: Parameters<typeof DELETE_handler>) => withApi(args[0], "DELETE", () => DELETE_handler(...args));
