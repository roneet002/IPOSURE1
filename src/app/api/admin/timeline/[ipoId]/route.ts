import { withApi } from "@/lib/api-helpers";
import { NextRequest } from "next/server";
import { fail, ok, readBody, requireAuth } from "@/lib/api-helpers";
import { query } from "@/lib/db";

export const dynamic = "force-dynamic";

// GET /api/admin/timeline/[ipoId] → steps for the admin timeline editor
async function GET_handler(_req: NextRequest, ctx: { params: Promise<{ ipoId: string }> }) {
  const auth = await requireAuth({});
  if (auth.error) return fail(auth.error, auth.status);
  const { ipoId } = await ctx.params;
  const steps = await query(
    `SELECT id, ipo_id, step_no, step_name, step_desc, step_status, done_date
     FROM timelines WHERE ipo_id=:id ORDER BY step_no`,
    { id: Number(ipoId) }
  );
  return ok(steps);
}

// PUT /api/admin/timeline/[ipoId] { steps: [{step_no, step_name, step_desc, step_status, done_date}] }
async function PUT_handler(req: NextRequest, ctx: { params: Promise<{ ipoId: string }> }) {
  const auth = await requireAuth({});
  if (auth.error) return fail(auth.error, auth.status);
  const { ipoId } = await ctx.params;
  let body: { steps?: Array<Record<string, unknown>> };
  try {
    body = await readBody(req);
  } catch {
    return fail("Invalid JSON body");
  }
  if (!Array.isArray(body.steps)) return fail("steps array is required");
  for (const s of body.steps) {
    const status = String(s.step_status) === "done" ? "done" : "pending";
    await query(
      `UPDATE timelines SET step_name=:name, step_desc=:desc, step_status=:status, done_date=:done
       WHERE ipo_id=:id AND step_no=:no`,
      {
        id: Number(ipoId),
        no: Number(s.step_no),
        name: String(s.step_name ?? "").trim(),
        desc: String(s.step_desc ?? "").trim() || null,
        status,
        done: status === "done" && s.done_date ? String(s.done_date) : null,
      }
    );
  }
  return ok({ saved: true });
}
export const GET = (...args: Parameters<typeof GET_handler>) => withApi(args[0], "GET", () => GET_handler(...args));
export const PUT = (...args: Parameters<typeof PUT_handler>) => withApi(args[0], "PUT", () => PUT_handler(...args));
