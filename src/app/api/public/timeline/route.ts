import { withApi } from "@/lib/api-helpers";
import { fail, ok } from "@/lib/api-helpers";
import { getIpoBySlug, getTimeline } from "@/lib/queries";

export const dynamic = "force-dynamic";

/**
 * GET /api/public/timeline?slug=xyz
 * Public IPO timeline (allotment journey steps) for a single IPO.
 */
async function GET_handler(req: Request) {
  const slug = new URL(req.url).searchParams.get("slug")?.trim() ?? "";
  if (!slug) return fail("slug is required", 400);
  const ipo = await getIpoBySlug(slug);
  if (!ipo) return fail("IPO not found", 404);
  const timeline = await getTimeline(ipo.id);
  return ok({
    ipo: { id: ipo.id, name: ipo.name, slug: ipo.slug },
    timeline,
  });
}
export const GET = (...args: Parameters<typeof GET_handler>) => withApi(args[0], "GET", () => GET_handler(...args));
