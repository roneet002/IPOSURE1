import { withApi } from "@/lib/api-helpers";
import { ok } from "@/lib/api-helpers";
import { getLearnArticles } from "@/lib/queries";

export const dynamic = "force-dynamic";

async function GET_handler(req: Request) {
  const type = new URL(req.url).searchParams.get("type");
  return ok(await getLearnArticles(type === "basics" ? "basics" : undefined));
}
export const GET = (...args: Parameters<typeof GET_handler>) => withApi(args[0], "GET", () => GET_handler(...args));
