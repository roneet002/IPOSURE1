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
    `SELECT id, type, title, slug, content, sort_order, status FROM learn ORDER BY type, sort_order, id`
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
  const type = "basics";
  let slug = slugify(String(body.slug ?? title));
  if (!slug) slug = `article-${Date.now()}`;
  const exists = await queryOne(`SELECT id FROM learn WHERE slug=:s`, { s: slug });
  if (exists) slug = `${slug}-${Date.now().toString(36)}`;
  const res = await execute(
    `INSERT INTO learn (type, title, slug, content, sort_order, status) VALUES (:t,:ti,:s,:c,:o,:st)`,
    {
      t: type,
      ti: title,
      s: slug,
      c: String(body.content ?? "").trim() || null,
      o: Number(body.sort_order ?? 0),
      st: body.status === 0 ? 0 : 1,
    }
  );
  return ok({ id: Number(res.insertId) }, { status: 201 });
}
export const GET = () => withApi(undefined, "GET", GET_handler);
export const POST = (...args: Parameters<typeof POST_handler>) => withApi(args[0], "POST", () => idempotent(args[0] as NextRequest, () => POST_handler(...args)));
