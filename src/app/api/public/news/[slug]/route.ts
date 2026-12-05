import { ok, fail } from "@/lib/api-helpers";
import { getNewsBySlug } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, ctx: { params: Promise<{ slug: string }> }) {
  const { slug } = await ctx.params;
  const item = await getNewsBySlug(slug);
  if (!item) return fail("Story not found", 404);
  return ok(item);
}
