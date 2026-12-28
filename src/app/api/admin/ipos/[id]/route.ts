import { withApi } from "@/lib/api-helpers";
import { NextRequest } from "next/server";
import { fail, ok, readBody, requireAuth } from "@/lib/api-helpers";
import { query, queryOne, execute } from "@/lib/db";
import { slugify, syncIpoEvents } from "@/lib/admin";

export const dynamic = "force-dynamic";

async function PUT_handler(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireAuth({});
  if (auth.error) return fail(auth.error, auth.status);
  const { id } = await ctx.params;
  const ipoId = Number(id);
  const existing = await queryOne(`SELECT id FROM ipos WHERE id=:id`, { id: ipoId });
  if (!existing) return fail("IPO not found", 404);

  let body: Record<string, unknown>;
  try {
    body = await readBody(req);
  } catch {
    return fail("Invalid JSON body");
  }
  const name = String(body.name ?? "").trim();
  if (!name) return fail("Company name is required");
  const status = ["upcoming", "open", "closed", "listed"].includes(String(body.status))
    ? String(body.status)
    : "upcoming";

  await query(
    `UPDATE ipos SET name=:name, logo_url=:logo_url, category=:category, industry=:industry,
       about=:about, website=:website, registrar=:registrar, registrar_url=:registrar_url, tag=:tag,
       price_min=:price_min, price_max=:price_max, lot_size=:lot_size, issue_size_cr=:issue_size_cr,
       open_date=:open_date, close_date=:close_date, allotment_date=:allotment_date, listing_date=:listing_date,
       status=:status, drhp_filed=:drhp_filed, watchlist=:watchlist, seo_title=:seo_title, seo_description=:seo_description
     WHERE id=:id`,
    {
      id: ipoId,
      name,
      logo_url: String(body.logo_url ?? "").trim() || null,
      category: String(body.category) === "sme" ? "sme" : "mainboard",
      industry: String(body.industry ?? "").trim() || null,
      about: String(body.about ?? "").trim() || null,
      website: String(body.website ?? "").trim() || null,
      registrar: String(body.registrar ?? "").trim() || null,
      registrar_url: String(body.registrar_url ?? "").trim() || null,
      tag: String(body.tag ?? "").trim() || null,
      price_min: body.price_min ? Number(body.price_min) : null,
      price_max: body.price_max ? Number(body.price_max) : null,
      lot_size: body.lot_size ? Number(body.lot_size) : null,
      issue_size_cr: body.issue_size_cr ? Number(body.issue_size_cr) : null,
      open_date: String(body.open_date ?? "").trim() || null,
      close_date: String(body.close_date ?? "").trim() || null,
      allotment_date: String(body.allotment_date ?? "").trim() || null,
      listing_date: String(body.listing_date ?? "").trim() || null,
      status,
      drhp_filed: body.drhp_filed ? 1 : 0,
      watchlist: body.watchlist ? 1 : 0,
      seo_title: String(body.seo_title ?? "").trim() || null,
      seo_description: String(body.seo_description ?? "").trim() || null,
    }
  );
  await syncIpoEvents(ipoId, {
    open_date: String(body.open_date ?? "").trim() || null,
    close_date: String(body.close_date ?? "").trim() || null,
    allotment_date: String(body.allotment_date ?? "").trim() || null,
    listing_date: String(body.listing_date ?? "").trim() || null,
  });
  return ok({ id: ipoId, slug: slugify(String(body.slug ?? name)) });
}

async function DELETE_handler(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireAuth({ delete: true });
  if (auth.error) return fail(auth.error, auth.status);
  const { id } = await ctx.params;
  const res = await execute(`DELETE FROM ipos WHERE id=:id`, { id: Number(id) });
  if (Number(res.affectedRows) === 0) return fail("IPO not found", 404);
  return ok({ deleted: true });
}
export const PUT = (...args: Parameters<typeof PUT_handler>) => withApi(args[0], "PUT", () => PUT_handler(...args));
export const DELETE = (...args: Parameters<typeof DELETE_handler>) => withApi(args[0], "DELETE", () => DELETE_handler(...args));
