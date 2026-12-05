import { ok, fail } from "@/lib/api-helpers";
import { getLearnBySlug } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, ctx: { params: Promise<{ slug: string }> }) {
  const { slug } = await ctx.params;
  const article = await getLearnBySlug(slug);
  if (!article) return fail("Article not found", 404);
  return ok(article);
}
