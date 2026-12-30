import { query } from "./db";

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 200);
}

/** `ipos.detail_json` ke liye size cap (chars) — ek badi paste se DB row bhaari na ho. */
export const DETAIL_JSON_MAX = 400_000;

/**
 * Admin body -> `ipos.detail_json` ka final value.
 * - key body me he hi nahi  -> purana value jaisa tha waisa rakho (doosre integrations
 *   detail content na mita dein)
 * - khaali string           -> null (public page ke detail blocks bas hide ho jaate hain)
 * - invalid / oversized     -> error string; DB kabhi corrupt JSON pakadta hi nahi aur
 *   admin ka likha hua content galti se null bhi nahi hota
 */
export function mergeDetailJson(
  raw: unknown,
  current: string | null
): { value: string | null } | { error: string } {
  if (raw === undefined) return { value: current };
  const s = typeof raw === "string" ? raw.trim() : "";
  if (!s) return { value: null };
  if (s.length > DETAIL_JSON_MAX) {
    return { error: `detail_json is too large (max ${DETAIL_JSON_MAX} characters)` };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(s);
  } catch {
    return { error: "detail_json is not valid JSON" };
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return { error: "detail_json must be a JSON object" };
  }
  return { value: JSON.stringify(parsed) };
}

/** Keep calendar events in sync with an IPO's open/close/allotment/listing dates. */
export async function syncIpoEvents(ipoId: number, dates: {
  open_date: string | null; close_date: string | null;
  allotment_date: string | null; listing_date: string | null;
}) {
  await query(`DELETE FROM events WHERE ipo_id=:id`, { id: ipoId });
  const pairs: Array<[string | null, "open" | "close" | "allotment" | "listing"]> = [
    [dates.open_date, "open"],
    [dates.close_date, "close"],
    [dates.allotment_date, "allotment"],
    [dates.listing_date, "listing"],
  ];
  for (const [date, type] of pairs) {
    if (!date) continue;
    await query(
      `INSERT IGNORE INTO events (ipo_id, event_date, event_type) VALUES (:id, :d, :t)`,
      { id: ipoId, d: date, t: type }
    );
  }
}

/** Ensure default 4-step allotment timeline exists for an IPO. */
export async function ensureTimeline(ipoId: number) {
  const existing = await query(`SELECT COUNT(*) AS c FROM timelines WHERE ipo_id=:id`, { id: ipoId });
  if (Number((existing[0] as { c: number }).c) > 0) return;
  const steps = [
    [1, "Basis of Allotment", "Allotment ka base decide hota hai"],
    [2, "Refunds", "Non-allotted amount unblock hota hai"],
    [3, "Demat Credit", "Allotted shares demat me aate hain"],
    [4, "Listing", "Shares exchange par list hote hain"],
  ] as const;
  for (const [no, name, desc] of steps) {
    await query(
      `INSERT INTO timelines (ipo_id, step_no, step_name, step_desc, step_status) VALUES (:id, :no, :name, :desc, 'pending')`,
      { id: ipoId, no, name, desc }
    );
  }
}
