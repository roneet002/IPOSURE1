import { withApi, idempotent } from "@/lib/api-helpers";
import { NextRequest } from "next/server";
import { fail, ok, readBody, requireAuth } from "@/lib/api-helpers";
import { query, queryOne, execute } from "@/lib/db";
import { slugify, syncIpoEvents, ensureTimeline, mergeDetailJson } from "@/lib/admin";

export const dynamic = "force-dynamic";

// mysql2 returns DECIMAL columns as strings; admin UI calls .toFixed() on them.
const NUMERIC_COLS = [
  "price_min", "price_max", "issue_size_cr", "lot_size",
  "sub_total", "sub_qib", "sub_nii", "sub_rii",
  "perf_issue_price", "perf_listing_price", "perf_listing_gain_pct",
  "perf_current_price", "perf_gain_from_issue_pct",
  "promoter_pre", "promoter_post", "fresh_issue_cr", "ofs_cr",
  "revenue_cr", "profit_cr", "pe_ratio", "rating",
] as const;

function numify(row: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = { ...row };
  for (const k of NUMERIC_COLS) {
    const v = out[k];
    if (v !== null && v !== undefined && v !== "") out[k] = Number(v);
  }
  return out;
}

async function GET_handler() {
  const auth = await requireAuth({});
  if (auth.error) return fail(auth.error, auth.status);
  const rows = await query(
    `SELECT i.*,
            s.total AS sub_total, s.qib AS sub_qib, s.nii AS sub_nii, s.rii AS sub_rii,
            p.issue_price AS perf_issue_price, p.listing_price AS perf_listing_price,
            p.listing_gain_pct AS perf_listing_gain_pct, p.current_price AS perf_current_price,
            p.gain_from_issue_pct AS perf_gain_from_issue_pct
     FROM ipos i
     LEFT JOIN subscriptions s ON s.ipo_id=i.id
     LEFT JOIN performances p ON p.ipo_id=i.id
     ORDER BY i.created_at DESC, i.id DESC`
  );
  return ok(rows.map((r) => numify(r as Record<string, unknown>)));
}

async function POST_handler(req: NextRequest) {
  const auth = await requireAuth({});
  if (auth.error) return fail(auth.error, auth.status);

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
  const category = String(body.category) === "sme" ? "sme" : "mainboard";
  const detail = mergeDetailJson(body.detail_json, null);
  if ("error" in detail) return fail(detail.error);

  let slug = slugify(String(body.slug ?? name));
  if (!slug) slug = `ipo-${Date.now()}`;
  const exists = await queryOne(`SELECT id FROM ipos WHERE slug=:s`, { s: slug });
  if (exists) slug = `${slug}-${Date.now().toString(36)}`;

  const res = await execute(
    `INSERT INTO ipos (name, slug, logo_url, category, industry, about, website, registrar, registrar_url, tag,
       price_min, price_max, lot_size, issue_size_cr, open_date, close_date, allotment_date, listing_date,
       status, drhp_filed, watchlist, seo_title, seo_description,
       promoter_pre, promoter_post, fresh_issue_cr, ofs_cr, revenue_cr, profit_cr, pe_ratio, rating, strengths, risks,
       detail_json)
     VALUES (:name,:slug,:logo_url,:category,:industry,:about,:website,:registrar,:registrar_url,:tag,
       :price_min,:price_max,:lot_size,:issue_size_cr,:open_date,:close_date,:allotment_date,:listing_date,
       :status,:drhp_filed,:watchlist,:seo_title,:seo_description,
       :promoter_pre,:promoter_post,:fresh_issue_cr,:ofs_cr,:revenue_cr,:profit_cr,:pe_ratio,:rating,:strengths,:risks,
       :detail_json)`,
    {
      name,
      slug,
      logo_url: String(body.logo_url ?? "").trim() || null,
      category,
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
      promoter_pre: body.promoter_pre ? Number(body.promoter_pre) : null,
      promoter_post: body.promoter_post ? Number(body.promoter_post) : null,
      fresh_issue_cr: body.fresh_issue_cr ? Number(body.fresh_issue_cr) : null,
      ofs_cr: body.ofs_cr ? Number(body.ofs_cr) : null,
      revenue_cr: body.revenue_cr ? Number(body.revenue_cr) : null,
      profit_cr: body.profit_cr ? Number(body.profit_cr) : null,
      pe_ratio: body.pe_ratio ? Number(body.pe_ratio) : null,
      rating: body.rating ? Number(body.rating) : null,
      strengths: String(body.strengths ?? "").trim() || null,
      risks: String(body.risks ?? "").trim() || null,
      detail_json: detail.value,
    }
  );
  const id = Number(res.insertId);
  await syncIpoEvents(id, {
    open_date: String(body.open_date ?? "").trim() || null,
    close_date: String(body.close_date ?? "").trim() || null,
    allotment_date: String(body.allotment_date ?? "").trim() || null,
    listing_date: String(body.listing_date ?? "").trim() || null,
  });
  await ensureTimeline(id);
  return ok({ id, slug }, { status: 201 });
}
export const GET = () => withApi(undefined, "GET", GET_handler);
export const POST = (...args: Parameters<typeof POST_handler>) => withApi(args[0], "POST", () => idempotent(args[0] as NextRequest, () => POST_handler(...args)));
