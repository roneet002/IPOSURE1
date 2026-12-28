import { withApi } from "@/lib/api-helpers";
import { NextRequest } from "next/server";
import { fail, ok, readBody, requireAuth } from "@/lib/api-helpers";
import { query } from "@/lib/db";

export const dynamic = "force-dynamic";

// PUT /api/admin/performance/[ipoId] { issue_price, listing_price, listing_gain_pct, current_price, gain_from_issue_pct, listed_on }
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
  const issue = num(body.issue_price);
  const listing = num(body.listing_price);
  if (issue === null || listing === null) return fail("Issue price and listing price are required");
  await query(
    `INSERT INTO performances (ipo_id, issue_price, listing_price, listing_gain_pct, current_price, gain_from_issue_pct, listed_on)
     VALUES (:id,:issue,:listing,:lgain,:current,:gain,:listed)
     ON DUPLICATE KEY UPDATE issue_price=:issue, listing_price=:listing, listing_gain_pct=:lgain,
       current_price=:current, gain_from_issue_pct=:gain, listed_on=:listed`,
    {
      id: Number(ipoId),
      issue,
      listing,
      lgain: num(body.listing_gain_pct) ?? 0,
      current: num(body.current_price),
      gain: num(body.gain_from_issue_pct),
      listed: String(body.listed_on ?? "").trim() || null,
    }
  );
  return ok({ saved: true });
}
export const PUT = (...args: Parameters<typeof PUT_handler>) => withApi(args[0], "PUT", () => PUT_handler(...args));
