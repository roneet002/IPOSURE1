import { withApi, idempotent } from "@/lib/api-helpers";
import { NextRequest } from "next/server";
import { fail, ok, readBody, requireAuth } from "@/lib/api-helpers";
import { query, execute } from "@/lib/db";

export const dynamic = "force-dynamic";

async function GET_handler() {
  const auth = await requireAuth({});
  if (auth.error) return fail(auth.error, auth.status);
  const rows = await query(
    `SELECT id, episode_no, title, description, duration_min, published_on, category, host,
            audio_url, instagram_url, youtube_url, featured, status
     FROM podcasts ORDER BY episode_no DESC`
  );
  return ok(rows);
}

async function POST_handler(req: NextRequest) {
  const auth = await requireAuth({});
  if (auth.error) return fail(auth.error, auth.status);
  let body: Record<string, unknown>;
  try {
    body = await readBody(req);
  } catch {
    return fail("Invalid JSON body");
  }
  const title = String(body.title ?? "").trim();
  if (!title) return fail("Title is required");
  const res = await execute(
    `INSERT INTO podcasts (episode_no, title, description, duration_min, published_on, category, host,
       audio_url, instagram_url, youtube_url, featured, status)
     VALUES (:no,:title,:desc,:dur,:date,:cat,:host,:audio,:instagram,:youtube,:featured,:status)`,
    {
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
  return ok({ id: Number(res.insertId) }, { status: 201 });
}
export const GET = () => withApi(undefined, "GET", GET_handler);
export const POST = (...args: Parameters<typeof POST_handler>) => withApi(args[0], "POST", () => idempotent(args[0] as NextRequest, () => POST_handler(...args)));
