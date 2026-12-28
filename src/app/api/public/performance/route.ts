import { withApi } from "@/lib/api-helpers";
import { ok } from "@/lib/api-helpers";
import { getPerformances, getPerformanceHighlights } from "@/lib/queries";

export const dynamic = "force-dynamic";

// GET /api/public/performance?tab=gainers|losers|all
async function GET_handler(req: Request) {
  const tab = new URL(req.url).searchParams.get("tab") || "all";
  let list = await getPerformances();
  if (tab === "gainers") list = list.filter((i) => (i.perf_gain_from_issue_pct ?? 0) > 0);
  if (tab === "losers") list = list.filter((i) => (i.perf_gain_from_issue_pct ?? 0) < 0);
  const highlights = await getPerformanceHighlights();
  return ok({ list, highlights });
}
export const GET = (...args: Parameters<typeof GET_handler>) => withApi(args[0], "GET", () => GET_handler(...args));
