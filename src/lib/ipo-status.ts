/**
 * IPO ka lifecycle status — dates se derive (spec 1-3).
 *
 * Ise `queries.ts` (server) aur admin ka IPO editor (client) dono padhte hain, isliye ye
 * alag pure module me he: `queries.ts` server-only DB lib import karta he, wo client bundle
 * me jaana hi nahi chahiye.
 *
 *   listing_date <= today            -> listed   (terminal)
 *   today <  open_date               -> upcoming
 *   open_date <= today <= close_date -> open
 *   today >  close_date              -> closed
 * Dates missing ho to stored `status` column par fallback.
 */
import type { IpoStatus } from "./types";

/** Local-timezone "YYYY-MM-DD" (dateStrings mode me bhi ISO-ish hi aata he). */
export function dayOnly(v: unknown): string | null {
  if (v === null || v === undefined) return null;
  const s = String(v).slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : null;
}

export function todayStr(d: Date = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function statusFromDates(
  open: string | null | undefined,
  close: string | null | undefined,
  listing: string | null | undefined,
  fallback?: IpoStatus | null,
  today = todayStr()
): IpoStatus {
  const o = dayOnly(open);
  const c = dayOnly(close);
  const l = dayOnly(listing);
  if (l && today >= l) return "listed";
  if (o && today < o) return "upcoming";
  if (o && c && today >= o && today <= c) return "open";
  if (c && today > c) return "closed";
  return (fallback ?? "upcoming") as IpoStatus;
}

/** Admin editor me live preview: "aaj ke hisab se ye IPO ______ dikhega". */
export const STATUS_HINT: Record<IpoStatus, string> = {
  upcoming: "Upcoming — open date aage he, to upcoming slots me dikhega",
  open: "Open — subscription chal rahi he, to open slots me dikhega",
  closed: "Closed — subscription band, allotment/listing baaki",
  listed: "Listed — listing date nikal chuki, to listed/performance slots me dikhega",
};
