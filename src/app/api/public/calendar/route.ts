import { ok, fail } from "@/lib/api-helpers";
import { getCalendarMonth } from "@/lib/queries";

export const dynamic = "force-dynamic";

// GET /api/public/calendar?year=2026&month=12
export async function GET(req: Request) {
  const sp = new URL(req.url).searchParams;
  const year = Number(sp.get("year"));
  const month = Number(sp.get("month"));
  if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12) {
    return fail("Pass valid year and month (1-12)", 400);
  }
  return ok(await getCalendarMonth(year, month));
}
