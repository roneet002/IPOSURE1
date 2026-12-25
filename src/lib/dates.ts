/**
 * Date formatting and IST day keys, in a module with no database imports.
 *
 * These used to live in `api.ts`, which also opens Mongoose. A `"use client"` component that wanted
 * one date helper therefore pulled the whole server read layer — and `mongoose` — into the browser
 * bundle, which the Next build rejects. The functions are pure `Intl` calls, so they belong here and
 * `api.ts` re-exports them; every existing `@/lib/api` import keeps working unchanged.
 *
 * Everything on this page reads the market clock as IST, so a stored UTC midnight and a stored IST
 * timestamp resolve to the same calendar day.
 */

const IST_TIME_ZONE = "Asia/Kolkata";

export function formatDate(date: string | null | undefined) {
  if (!date) return "-";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "-";
  return parsed.toLocaleDateString("en-IN", {
    timeZone: IST_TIME_ZONE,
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTime(date: string | null | undefined) {
  if (!date) return "-";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "-";
  return parsed.toLocaleString("en-IN", {
    timeZone: IST_TIME_ZONE,
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatDateTimeIst(date: string | null | undefined) {
  return formatDateTime(date);
}

export function istDateKey(date: string | Date | null | undefined): string | null {
  if (!date) return null;
  const parsed = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(parsed.getTime())) return null;
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: IST_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(parsed);
  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;
  return year && month && day ? `${year}-${month}-${day}` : null;
}

export function istYear(date = new Date()): number {
  return Number(new Intl.DateTimeFormat("en-US", { timeZone: IST_TIME_ZONE, year: "numeric" }).format(date));
}

export function formatDateRange(open: string | null | undefined, close: string | null | undefined) {
  if (!open || !close) return "-";
  const o = new Date(open);
  const c = new Date(close);
  if (Number.isNaN(o.getTime()) || Number.isNaN(c.getTime())) return "-";
  const fmt = (d: Date) => d.toLocaleDateString("en-IN", {
    timeZone: IST_TIME_ZONE,
    day: "2-digit",
    month: "short",
  });
  return `${fmt(o)} - ${fmt(c)} ${istYear(o)}`;
}
