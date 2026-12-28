import { withApi } from "@/lib/api-helpers";
import { NextRequest } from "next/server";
import { fail, ok, readBody, requireAuth } from "@/lib/api-helpers";
import { query } from "@/lib/db";

export const dynamic = "force-dynamic";

// PUT /api/admin/subscriptions/[ipoId] { qib, nii, rii, total }
async function PUT_handler(req: NextRequest, ctx: { params: Promise<{ ipoId: string }> }) {
  const auth = await requireAuth({});
  if (auth.error) return fail(auth.error, auth.status);
  const { ipoId } = await ctx.params;
  let body: Record<string, unknown>;
  try {
    body = await readBody(req);
  } catch {
    return fail("Invalid JSON body");
  }
  const num = (v: unknown) => (v === "" || v === null || v === undefined ? null : Number(v));
  await query(
    `INSERT INTO subscriptions (ipo_id, qib, nii, rii, total) VALUES (:id,:qib,:nii,:rii,:total)
     ON DUPLICATE KEY UPDATE qib=:qib, nii=:nii, rii=:rii, total=:total`,
    {
      id: Number(ipoId),
      qib: num(body.qib),
      nii: num(body.nii),
      rii: num(body.rii),
      total: num(body.total),
    }
  );
  return ok({ saved: true });
}
export const PUT = (...args: Parameters<typeof PUT_handler>) => withApi(args[0], "PUT", () => PUT_handler(...args));
