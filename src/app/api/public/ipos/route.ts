import { ok, fail } from "@/lib/api-helpers";
import { getAllIpos, getIpoBySlug, getOpenIpos, getUpcomingIpos, getRecentlyListed } from "@/lib/queries";

export const dynamic = "force-dynamic";

// GET /api/public/ipos?status=open|upcoming|listed|closed&category=mainboard|sme&search=xyz
export async function GET(req: Request) {
  const sp = new URL(req.url).searchParams;
  const status = sp.get("status");
  const category = sp.get("category");
  const search = sp.get("search");

  let list = await getAllIpos();
  if (status === "open") list = await getOpenIpos();
  else if (status === "upcoming") list = await getUpcomingIpos();
  else if (status === "listed") list = await getRecentlyListed(100);

  if (category && ["mainboard", "sme"].includes(category)) {
    list = list.filter((i) => i.category === category);
  }
  if (search) {
    const q = search.toLowerCase();
    list = list.filter(
      (i) => i.name.toLowerCase().includes(q) || (i.industry ?? "").toLowerCase().includes(q)
    );
  }
  return ok(list);
}

export function POST() {
  return fail("Use the admin API to create IPOs", 405);
}
