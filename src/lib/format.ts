export function fmtPrice(v: number | string | null | undefined): string {
  if (v === null || v === undefined || v === "") return "—";
  const n = Number(v);
  if (!Number.isFinite(n)) return String(v);
  return `₹${n.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
}

export function fmtPct(v: number | string | null | undefined): string {
  if (v === null || v === undefined || v === "") return "—";
  const n = Number(v);
  if (!Number.isFinite(n)) return String(v);
  const s = n > 0 ? "+" : "";
  return `${s}${n.toFixed(2)}%`;
}

/** mysql2 returns DATETIME as Date objects, so accept both string and Date. */
function toDate(v: string | Date): Date {
  if (v instanceof Date) return v;
  const s = String(v).includes("T") ? String(v) : String(v).replace(" ", "T");
  return new Date(s);
}

/** Sab dates IST (Asia/Kolkata) me dikhte hain — visitor ka timezone kuch bhi ho. */
const IST = "Asia/Kolkata";
export function localeTag(locale: string): string {
  if (locale === "hi") return "hi-IN";
  if (locale === "gu") return "gu-IN";
  return "en-IN";
}

export function fmtDate(iso: string | Date | null | undefined, locale = "en"): string {
  if (!iso) return "—";
  const d = toDate(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleDateString(localeTag(locale), {
    timeZone: IST,
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function fmtDateShort(iso: string | Date | null | undefined, locale = "en"): string {
  if (!iso) return "—";
  const d = toDate(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleDateString(localeTag(locale), {
    timeZone: IST,
    day: "numeric",
    month: "short",
  });
}

export function fmtDateTime(iso: string | Date | null | undefined, locale = "en"): string {
  if (!iso) return "—";
  const d = toDate(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleString(localeTag(locale), {
    timeZone: IST,
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

/** Aaj ki date IST (YYYY-MM-DD) — server-side lifecycle filters ke liye.
 *  Helper alag function me hai taaki component render body lint-pure rahe;
 *  pages jo ise call karte hain wo per-request dynamic (DB fetch) hote hain. */
export function todayISTKey(): string {
  return new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);
}

export function monthName(year: number, month: number, locale = "en"): string {
  const d = new Date(year, month - 1, 1);
  return d.toLocaleDateString(localeTag(locale), {
    timeZone: IST,
    month: "long",
    year: "numeric",
  });
}
