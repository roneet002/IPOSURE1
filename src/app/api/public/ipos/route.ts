import { withApi } from "@/lib/api-helpers";
import { ok, fail } from "@/lib/api-helpers";
import { getAllIpos, getIpoBySlug, getOpenIpos, getUpcomingIpos, getRecentlyListed } from "@/lib/queries";

export const dynamic = "force-dynamic";

// GET /api/public/ipos?status=open|upcoming|listed|closed&category=mainboard|sme&search=xyz
async function GET_handler(req: Request) {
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

  // Pagination: ?page=2&pageSize=20 → envelope; without ?page= plain array (back-compat)
  const pageParam = sp.get("page");
  if (pageParam) {
    const pageSize = Math.min(100, Math.max(1, Number(sp.get("pageSize") ?? 20) || 20));
    const page = Math.max(1, Number(pageParam) || 1);
    const total = list.length;
    return ok({
      items: list.slice((page - 1) * pageSize, page * pageSize),
      page,
      pageSize,
      total,
      pages: Math.max(1, Math.ceil(total / pageSize)),
    });
  }
  return ok(list);
}

export function POST() {
  return fail("Use the admin API to create IPOs", 405);
}
export const GET = (...args: Parameters<typeof GET_handler>) => withApi(args[0], "GET", () => GET_handler(...args));
