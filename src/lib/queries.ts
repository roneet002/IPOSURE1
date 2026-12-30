import { query, queryOne, toNum } from "./db";
import { cached, TTL } from "./cache";
import { isHidden, type SurfaceGroup } from "./surfaces";
import { dayOnly as dayOnlyOf, statusFromDates } from "./ipo-status";
import type { Ipo, IpoDetail, NewsItem, Podcast, Faq, GlossaryTerm, LearnArticle, CalendarEvent, TimelineStep } from "./types";

const IPO_SELECT = `
  SELECT i.*,
         s.total AS sub_total, s.qib AS sub_qib, s.nii AS sub_nii, s.rii AS sub_rii,
         p.issue_price AS perf_issue_price, p.listing_price AS perf_listing_price,
         p.listing_gain_pct AS perf_listing_gain_pct, p.current_price AS perf_current_price,
         p.gain_from_issue_pct AS perf_gain_from_issue_pct
  FROM ipos i
  LEFT JOIN subscriptions s ON s.ipo_id = i.id
  LEFT JOIN performances p ON p.ipo_id = i.id
`;

// Date-derived lifecycle windows (spec 1-3) — status ab dates se nikalta he, stored column se nahi.
const W_OPEN = `i.open_date IS NOT NULL AND i.open_date <= CURDATE()
   AND (i.close_date IS NULL OR i.close_date >= CURDATE())
   AND (i.listing_date IS NULL OR i.listing_date > CURDATE())`;
const W_UPCOMING = `i.open_date IS NOT NULL AND i.open_date > CURDATE()`;
const W_LISTED = `i.listing_date IS NOT NULL AND i.listing_date <= CURDATE()`;
// open + upcoming = abhi close nahi hua aur list nahi hua
const W_ACTIVE = `(i.close_date IS NULL OR i.close_date >= CURDATE())
   AND (i.listing_date IS NULL OR i.listing_date > CURDATE())`;
// allotment finalised = close date nikal chuka (closed ya listed)
const W_ALLOTTED = `i.allotment_date IS NOT NULL AND i.close_date IS NOT NULL AND i.close_date < CURDATE()`;

/** Local-timezone "YYYY-MM-DD" — helper `ipo-status.ts` me he (admin editor bhi wahi padhta he). */
const dayOnly = dayOnlyOf;

/**
 * Status AUTO from dates (spec 1-3) — admin sirf dates bharta he, status code derive karta he:
 *   listing_date <= today              -> listed   (terminal)
 *   today <  open_date                 -> upcoming
 *   open_date <= today <= close_date    -> open
 *   today >  close_date                -> closed
 * Stored `status` column sirf fallback he (jab dates missing hon).
 */
export function deriveStatus(r: Record<string, unknown>): Ipo["status"] {
  return statusFromDates(dayOnly(r.open_date), dayOnly(r.close_date), dayOnly(r.listing_date), r.status as Ipo["status"]);
}

/**
 * `ipos.detail_json` (TEXT) -> typed object. Kharab JSON kabhi crash nahi karta —
 * admin ne JSON manually edit kiya ho to section sirf hide ho jate hain.
 */
export function parseDetail(raw: unknown): IpoDetail | null {
  const s = typeof raw === "string" ? raw.trim() : "";
  if (!s) return null;
  try {
    const v = JSON.parse(s) as unknown;
    return v && typeof v === "object" && !Array.isArray(v) ? (v as IpoDetail) : null;
  } catch {
    return null;
  }
}

export function mapIpo(r: Record<string, unknown>): Ipo {
  const issuePrice = toNum(r.perf_issue_price);
  const listingPrice = toNum(r.perf_listing_price);
  const currentPrice = toNum(r.perf_current_price);
  // Listing Gain % = (Listing - Issue) / Issue * 100 (spec 8).
  const listingGain =
    issuePrice !== null && listingPrice !== null
      ? ((listingPrice - issuePrice) / issuePrice) * 100
      : toNum(r.perf_listing_gain_pct);
  // Gain From Issue % = (Current - Issue) / Issue * 100 (spec 8).
  const gainFromIssue =
    issuePrice !== null && currentPrice !== null
      ? ((currentPrice - issuePrice) / issuePrice) * 100
      : toNum(r.perf_gain_from_issue_pct);
  return {
    id: Number(r.id),
    name: String(r.name),
    slug: String(r.slug),
    logo_url: (r.logo_url as string) ?? null,
    category: r.category as Ipo["category"],
    industry: (r.industry as string) ?? null,
    about: (r.about as string) ?? null,
    website: (r.website as string) ?? null,
    registrar: (r.registrar as string) ?? null,
    registrar_url: (r.registrar_url as string) ?? null,
    tag: (r.tag as string) ?? null,
    price_min: toNum(r.price_min),
    price_max: toNum(r.price_max),
    lot_size: toNum(r.lot_size),
    issue_size_cr: toNum(r.issue_size_cr),
    promoter_pre: toNum(r.promoter_pre),
    promoter_post: toNum(r.promoter_post),
    fresh_issue_cr: toNum(r.fresh_issue_cr),
    ofs_cr: toNum(r.ofs_cr),
    revenue_cr: toNum(r.revenue_cr),
    profit_cr: toNum(r.profit_cr),
    pe_ratio: toNum(r.pe_ratio),
    rating: toNum(r.rating),
    strengths: (r.strengths as string) ?? null,
    risks: (r.risks as string) ?? null,
    detail: parseDetail(r.detail_json),
    updated_at: (r.updated_at as string) ?? null,
    open_date: (r.open_date as string) ?? null,
    close_date: (r.close_date as string) ?? null,
    allotment_date: (r.allotment_date as string) ?? null,
    listing_date: (r.listing_date as string) ?? null,
    status: deriveStatus(r),
    drhp_filed: Number(r.drhp_filed ?? 0),
    watchlist: Number(r.watchlist ?? 0),
    sub_total: toNum(r.sub_total),
    sub_qib: toNum(r.sub_qib),
    sub_nii: toNum(r.sub_nii),
    sub_rii: toNum(r.sub_rii),
    perf_issue_price: issuePrice,
    perf_listing_price: listingPrice,
    perf_listing_gain_pct: listingGain,
    perf_current_price: currentPrice,
    perf_gain_from_issue_pct: gainFromIssue,
  };
}

export function getOpenIpos(): Promise<Ipo[]> {
  return cached("list:open", TTL.list, async () => {
    const rows = await query(`${IPO_SELECT} WHERE ${W_OPEN} ORDER BY i.open_date, i.name`);
    return rows.map(mapIpo);
  });
}

export function getUpcomingIpos(): Promise<Ipo[]> {
  return cached("list:upcoming", TTL.list, async () => {
    const rows = await query(`${IPO_SELECT} WHERE ${W_UPCOMING} ORDER BY i.open_date, i.name`);
    return rows.map(mapIpo);
  });
}

export async function getRecentlyClosed(limit = 3): Promise<Ipo[]> {
  const rows = await query(
    `${IPO_SELECT} WHERE ${W_ALLOTTED}
     ORDER BY i.allotment_date DESC, i.id DESC LIMIT ${Math.max(1, Math.min(limit, 20))}`
  );
  return rows.map(mapIpo);
}

export async function getRecentlyListed(limit = 10): Promise<Ipo[]> {
  const rows = await query(
    `${IPO_SELECT} WHERE ${W_LISTED} AND p.ipo_id IS NOT NULL
     ORDER BY p.listed_on DESC, i.id DESC LIMIT ${Math.max(1, Math.min(limit, 50))}`
  );
  return rows.map(mapIpo);
}

export function getPerformances(): Promise<Ipo[]> {
  return cached("list:perf", TTL.list, async () => {
    const rows = await query(
      `${IPO_SELECT} WHERE ${W_LISTED} AND p.ipo_id IS NOT NULL ORDER BY p.listed_on DESC`
    );
    return rows.map(mapIpo);
  });
}

export async function getPerformanceHighlights(): Promise<{
  best: Ipo | null; weakest: Ipo | null; mostStable: Ipo | null;
}> {
  const rows = await query(
    `${IPO_SELECT} WHERE ${W_LISTED} AND p.ipo_id IS NOT NULL`
  );
  const list = rows.map(mapIpo).filter((x) => x.perf_gain_from_issue_pct !== null);
  if (list.length === 0) return { best: null, weakest: null, mostStable: null };
  const best = list.reduce((a, b) => ((b.perf_gain_from_issue_pct ?? -999) > (a.perf_gain_from_issue_pct ?? -999) ? b : a));
  const weakest = list.reduce((a, b) => ((b.perf_gain_from_issue_pct ?? 999) < (a.perf_gain_from_issue_pct ?? 999) ? b : a));
  const mostStable = list
    .filter((x) => x.perf_listing_gain_pct !== null)
    .reduce((a, b) => {
      const da = Math.abs((a.perf_gain_from_issue_pct ?? 0) - (a.perf_listing_gain_pct ?? 0));
      const db = Math.abs((b.perf_gain_from_issue_pct ?? 0) - (b.perf_listing_gain_pct ?? 0));
      return db < da ? b : a;
    });
  return { best, weakest, mostStable };
}

export async function getHomeStats(): Promise<{
  openCount: number;
  topSubscription: { value: number | null; ipo: string | null };
  bestListingGain: { value: number | null; ipo: string | null };
  largestIssue: { value: number | null; ipo: string | null };
}> {
  const open = await getOpenIpos();
  const largestRows = await query(
    `SELECT i.name, i.issue_size_cr FROM ipos i
     WHERE ${W_ACTIVE} AND i.issue_size_cr IS NOT NULL ORDER BY i.issue_size_cr DESC LIMIT 1`
  );
  // Best Listing Gain % = (Listing - Issue)/Issue*100 (spec 8) — code me compute.
  const bestRows = await query(
    `SELECT i.name, p.issue_price, p.listing_price FROM performances p JOIN ipos i ON i.id=p.ipo_id
     WHERE ${W_LISTED}`
  );
  let bestListing: { value: number | null; ipo: string | null } = { value: null, ipo: null };
  for (const row of bestRows) {
    const ip = toNum(row.issue_price);
    const lp = toNum(row.listing_price);
    if (ip === null || lp === null || ip === 0) continue;
    const v = ((lp - ip) / ip) * 100;
    if (bestListing.value === null || v > bestListing.value) bestListing = { value: v, ipo: String(row.name) };
  }
  const topSub = open
    .filter((x) => x.sub_total !== null)
    .sort((a, b) => (b.sub_total ?? 0) - (a.sub_total ?? 0))[0];
  return {
    openCount: open.length,
    topSubscription: topSub ? { value: topSub.sub_total, ipo: topSub.name } : { value: null, ipo: null },
    bestListingGain: bestListing,
    largestIssue: largestRows[0]
      ? { value: toNum(largestRows[0].issue_size_cr), ipo: String(largestRows[0].name) }
      : { value: null, ipo: null },
  };
}

export async function getIpoBySlug(slug: string): Promise<Ipo | null> {
  const r = await queryOne(`${IPO_SELECT} WHERE i.slug = :slug`, { slug });
  return r ? mapIpo(r) : null;
}

export async function getAllIpos(): Promise<Ipo[]> {
  const rows = await query(`${IPO_SELECT} ORDER BY i.open_date DESC, i.id DESC`);
  return rows.map(mapIpo);
}

/** Sector URL-slug — footer "IPO by Sector" links aur /ipo-directory filter dono yahi use karte hain. */
export function sectorSlug(industry: string): string {
  return industry.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

/** IPO ka "year" facet (dateStrings 'YYYY-MM-DD'): open → close → listing order me pehla available. */
export function ipoYear(ipo: Ipo): number | null {
  const src = ipo.open_date ?? ipo.close_date ?? ipo.listing_date;
  if (!src) return null;
  const y = Number(src.slice(0, 4));
  return Number.isFinite(y) ? y : null;
}

/** Footer columns + /ipo-directory chips ke liye facets (DB-driven, isliye links hamesha valid). */
export function ipoFacets(all: Ipo[]): { years: number[]; sectors: { label: string; slug: string }[] } {
  const years = [...new Set(all.map(ipoYear).filter((y): y is number => y !== null))].sort((a, b) => b - a);
  const sectorMap = new Map<string, string>();
  for (const ipo of all) {
    if (ipo.industry) sectorMap.set(sectorSlug(ipo.industry), ipo.industry);
  }
  const sectors = [...sectorMap.entries()]
    .map(([slug, label]) => ({ slug, label }))
    .sort((a, b) => a.label.localeCompare(b.label));
  return { years, sectors };
}

export async function getNews(limit = 20): Promise<NewsItem[]> {
  const rows = await query(
    `SELECT id, category, title, slug, excerpt, image_url, published_at, status
     FROM news WHERE status=1 ORDER BY published_at DESC LIMIT ${Math.max(1, Math.min(limit, 100))}`
  );
  return rows as unknown as NewsItem[];
}

export async function getNewsBySlug(slug: string): Promise<(NewsItem & { content: string | null }) | null> {
  return (await queryOne(
    `SELECT id, category, title, slug, excerpt, content, image_url, published_at, status
     FROM news WHERE slug=:slug AND status=1`,
    { slug }
  )) as (NewsItem & { content: string | null }) | null;
}

export async function getPodcasts(): Promise<{ youtube: Podcast[]; instagram: Podcast[] }> {
  const rows = await query(
    `SELECT id, episode_no, title, description, duration_min, published_on, category, host, audio_url,
            instagram_url, youtube_url, featured, status
     FROM podcasts WHERE status=1 ORDER BY published_on DESC, episode_no DESC`
  );
  const list = rows as unknown as Podcast[];
  return {
    youtube: list.filter((p) => p.youtube_url),
    instagram: list.filter((p) => p.instagram_url),
  };
}

export async function getFaqs(): Promise<Faq[]> {
  const rows = await query(
    `SELECT id, question, answer, sort_order, status FROM faqs WHERE status=1 ORDER BY sort_order, id`
  );
  return rows as unknown as Faq[];
}

export async function getGlossary(q?: string): Promise<GlossaryTerm[]> {
  const rows = q
    ? await query(
        `SELECT id, term, slug, definition, grp, sort_order, status FROM glossary
         WHERE status=1 AND (term LIKE :q OR definition LIKE :q OR grp LIKE :q) ORDER BY sort_order, term`,
        { q: `%${q}%` }
      )
    : await query(
        `SELECT id, term, slug, definition, grp, sort_order, status FROM glossary WHERE status=1 ORDER BY sort_order, term`
      );
  return rows as unknown as GlossaryTerm[];
}

export async function getLearnArticles(type?: "basics"): Promise<LearnArticle[]> {
  const rows = type
    ? await query(
        `SELECT id, type, title, slug, content, sort_order, status FROM learn
         WHERE status=1 AND type=:type ORDER BY sort_order, id`,
        { type }
      )
    : await query(
        `SELECT id, type, title, slug, content, sort_order, status FROM learn WHERE status=1 ORDER BY type, sort_order, id`
      );
  return rows as unknown as LearnArticle[];
}

export async function getLearnBySlug(slug: string): Promise<(LearnArticle & { content: string | null }) | null> {
  return (await queryOne(
    `SELECT id, type, title, slug, content, sort_order, status FROM learn WHERE slug=:slug AND status=1`,
    { slug }
  )) as (LearnArticle & { content: string | null }) | null;
}

/**
 * Ek mahine ke IPO events.
 *
 * `group` = kaun sa surface calendar dikha raha he (home section ya /calendar page) —
 * admin → IPOs → Edit block 0 ki "Kahan dikhega" toggles wahin se aati hain, isliye filtering
 * yahi ho jaati he aur client ko kabhi chhupa hua event nahi milta.
 * (Events me `detail` filter ke liye attach hota he, return se pehle hata diya jata he.)
 */
export async function getCalendarMonth(
  year: number,
  month: number,
  group: SurfaceGroup = "table"
): Promise<{
  events: CalendarEvent[];
  days: Record<string, CalendarEvent[]>;
}> {
  const start = `${year}-${String(month).padStart(2, "0")}-01`;
  const end = `${year}-${String(month).padStart(2, "0")}-31`;
  const rows = await query(
    `SELECT e.id, e.ipo_id, i.name AS ipo_name, i.slug AS ipo_slug, e.event_date, e.event_type,
            i.status, i.industry, i.category, i.price_min, i.price_max, i.lot_size, i.issue_size_cr,
            i.open_date, i.close_date, i.allotment_date, i.listing_date, i.detail_json
     FROM events e
     JOIN ipos i ON i.id=e.ipo_id
     WHERE e.event_date BETWEEN :start AND :end
     ORDER BY e.event_date, FIELD(e.event_type,'open','close','allotment','listing')`,
    { start, end }
  );
  const dstr = (v: unknown) => (v == null ? null : String(v).slice(0, 10));
  const events = (rows as unknown as (CalendarEvent & { detail_json?: unknown; detail: IpoDetail | null })[])
    .map((e) => {
      const detail = parseDetail(e.detail_json);
      return {
        ...e,
        event_date: String(e.event_date).slice(0, 10),
        open_date: dstr(e.open_date),
        close_date: dstr(e.close_date),
        allotment_date: dstr(e.allotment_date),
        listing_date: dstr(e.listing_date),
        detail,
      };
    })
    .filter((e) => !isHidden(e.detail, group, "calendar"))
    .map(({ detail: _detail, detail_json: _json, ...rest }) => rest as CalendarEvent);
  const days: Record<string, CalendarEvent[]> = {};
  for (const e of events) {
    (days[e.event_date] ??= []).push(e);
  }
  return { events, days };
}

export async function getTimeline(ipoId: number): Promise<TimelineStep[]> {
  const rows = await query(
    `SELECT id, ipo_id, step_no, step_name, step_desc, step_status, done_date
     FROM timelines WHERE ipo_id=:ipoId ORDER BY step_no`,
    { ipoId }
  );
  return rows as unknown as TimelineStep[];
}

export function getSettings(): Promise<Record<string, string>> {
  return cached("settings", TTL.settings, async () => {
    const rows = await query(`SELECT skey, sval FROM settings`);
    const map: Record<string, string> = {};
    for (const r of rows) map[String(r.skey)] = String(r.sval ?? "");
    return map;
  });
}

export function pickLocale(settings: Record<string, string>, key: string, locale: string): string {
  return settings[`${key}.${locale}`] ?? settings[`${key}.en`] ?? settings[key] ?? "";
}
