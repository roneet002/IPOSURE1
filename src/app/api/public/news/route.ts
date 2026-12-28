import { withApi } from "@/lib/api-helpers";
import { ok } from "@/lib/api-helpers";
import { getNews } from "@/lib/queries";

export const dynamic = "force-dynamic";

async function GET_handler(req: Request) {
  const limit = Number(new URL(req.url).searchParams.get("limit") || 20);
  return ok(await getNews(limit));
}
export const GET = (...args: Parameters<typeof GET_handler>) => withApi(args[0], "GET", () => GET_handler(...args));
