import { ok } from "@/lib/api-helpers";
import { getNews } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const limit = Number(new URL(req.url).searchParams.get("limit") || 20);
  return ok(await getNews(limit));
}
