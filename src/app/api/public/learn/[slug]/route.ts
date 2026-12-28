import { withApi } from "@/lib/api-helpers";
import { ok, fail } from "@/lib/api-helpers";
import { getLearnBySlug } from "@/lib/queries";

export const dynamic = "force-dynamic";

async function GET_handler(_req: Request, ctx: { params: Promise<{ slug: string }> }) {
  const { slug } = await ctx.params;
  const article = await getLearnBySlug(slug);
  if (!article) return fail("Article not found", 404);
  return ok(article);
}
export const GET = (...args: Parameters<typeof GET_handler>) => withApi(args[0], "GET", () => GET_handler(...args));
