import { ok } from "@/lib/api-helpers";
import { getLearnArticles } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const type = new URL(req.url).searchParams.get("type");
  return ok(await getLearnArticles(type === "gmp-guide" ? "gmp-guide" : type === "basics" ? "basics" : undefined));
}
