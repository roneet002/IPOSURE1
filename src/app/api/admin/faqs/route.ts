import { withApi, idempotent } from "@/lib/api-helpers";
import { NextRequest } from "next/server";
import { fail, ok, readBody, requireAuth } from "@/lib/api-helpers";
import { query, execute } from "@/lib/db";

export const dynamic = "force-dynamic";

async function GET_handler() {
  const auth = await requireAuth({});
  if (auth.error) return fail(auth.error, auth.status);
  const rows = await query(
    `SELECT id, question, answer, sort_order, status FROM faqs ORDER BY sort_order, id`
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
  const question = String(body.question ?? "").trim();
  if (!question) return fail("Question is required");
  const res = await execute(
    `INSERT INTO faqs (question, answer, sort_order, status) VALUES (:q,:a,:o,:s)`,
    {
      q: question,
      a: String(body.answer ?? "").trim(),
      o: Number(body.sort_order ?? 0),
      s: body.status === 0 ? 0 : 1,
    }
  );
  return ok({ id: Number(res.insertId) }, { status: 201 });
}
export const GET = () => withApi(undefined, "GET", GET_handler);
export const POST = (...args: Parameters<typeof POST_handler>) => withApi(args[0], "POST", () => idempotent(args[0] as NextRequest, () => POST_handler(...args)));
