import { ok, fail } from "@/lib/api-helpers";
import { getIpoBySlug, getTimeline } from "@/lib/queries";

export const dynamic = "force-dynamic";

// GET /api/public/ipos/[slug] — full IPO detail incl. allotment timeline
export async function GET(_req: Request, ctx: { params: Promise<{ slug: string }> }) {
  const { slug } = await ctx.params;
  const ipo = await getIpoBySlug(slug);
  if (!ipo) return fail("IPO not found", 404);
  const timeline = await getTimeline(ipo.id);
  return ok({ ipo, timeline });
}
