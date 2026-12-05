import { query } from "./db";

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 200);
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
