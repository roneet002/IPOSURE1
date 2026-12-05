import { NextRequest } from "next/server";
import { fail, ok, readBody, requireAuth } from "@/lib/api-helpers";
import { query } from "@/lib/db";

export const dynamic = "force-dynamic";

// PUT /api/admin/gmp/[ipoId] { gmp, est_listing_gain_pct, trend }
export async function PUT(req: NextRequest, ctx: { params: Promise<{ ipoId: string }> }) {
  const auth = await requireAuth({});
  if (auth.error) return fail(auth.error, auth.status);
  const { ipoId } = await ctx.params;
  let body: Record<string, unknown>;
  try {
    body = await readBody(req);
  } catch {
    return fail("Invalid JSON body");
  }
  const gmp = Number(body.gmp ?? 0);
  const gain = Number(body.est_listing_gain_pct ?? 0);
  const trend = ["up", "down", "stable"].includes(String(body.trend)) ? String(body.trend) : "stable";
  await query(
    `INSERT INTO gmp (ipo_id, gmp, est_listing_gain_pct, trend) VALUES (:id,:gmp,:gain,:trend)
     ON DUPLICATE KEY UPDATE gmp=:gmp, est_listing_gain_pct=:gain, trend=:trend`,
    { id: Number(ipoId), gmp, gain, trend }
  );
  return ok({ saved: true });
}
