import { withApi, idempotent } from "@/lib/api-helpers";
import { NextRequest } from "next/server";
import { fail, ok, readBody, requireAuth } from "@/lib/api-helpers";
import { query, queryOne, execute } from "@/lib/db";
import { slugify } from "@/lib/admin";

export const dynamic = "force-dynamic";

async function GET_handler() {
  const auth = await requireAuth({});
  if (auth.error) return fail(auth.error, auth.status);
  const rows = await query(
    `SELECT id, category, title, slug, excerpt, content, image_url, published_at, status
     FROM news ORDER BY published_at DESC, id DESC`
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
  const category = ["ipo", "finance", "market"].includes(String(body.category))
    ? String(body.category)
    : "ipo";
  let slug = slugify(String(body.slug ?? title));
  if (!slug) slug = `story-${Date.now()}`;
  const exists = await queryOne(`SELECT id FROM news WHERE slug=:s`, { s: slug });
  if (exists) slug = `${slug}-${Date.now().toString(36)}`;

  const res = await execute(
    `INSERT INTO news (category, title, slug, excerpt, content, image_url, published_at, status)
     VALUES (:category,:title,:slug,:excerpt,:content,:image_url,:published_at,:status)`,
    {
      category,
      title,
      slug,
      excerpt: String(body.excerpt ?? "").trim() || null,
      content: String(body.content ?? "").trim() || null,
      image_url: String(body.image_url ?? "").trim() || null,
      published_at: String(body.published_at ?? new Date().toISOString().slice(0, 19).replace("T", " ")),
      status: body.status === 0 ? 0 : 1,
    }
  );
  return ok({ id: Number(res.insertId), slug }, { status: 201 });
}
export const GET = () => withApi(undefined, "GET", GET_handler);
export const POST = (...args: Parameters<typeof POST_handler>) => withApi(args[0], "POST", () => idempotent(args[0] as NextRequest, () => POST_handler(...args)));
