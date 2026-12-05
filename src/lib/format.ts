export function fmtPrice(v: number | null | undefined): string {
  if (v === null || v === undefined) return "—";
  return `₹${v.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
}

export function fmtPct(v: number | null | undefined): string {
  if (v === null || v === undefined) return "—";
  const s = v > 0 ? "+" : "";
  return `${s}${v.toFixed(2)}%`;
}

/** mysql2 returns DATETIME as Date objects, so accept both string and Date. */
function toDate(v: string | Date): Date {
  if (v instanceof Date) return v;
  const s = String(v).includes("T") ? String(v) : String(v).replace(" ", "T");
  return new Date(s);
}

export function fmtDate(iso: string | Date | null | undefined, locale = "en"): string {
  if (!iso) return "—";
  const d = toDate(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleDateString(locale === "hi" ? "hi-IN" : "en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function fmtDateShort(iso: string | Date | null | undefined, locale = "en"): string {
  if (!iso) return "—";
  const d = toDate(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleDateString(locale === "hi" ? "hi-IN" : "en-IN", {
    day: "numeric",
    month: "short",
  });
}

export function fmtDateTime(iso: string | Date | null | undefined, locale = "en"): string {
  if (!iso) return "—";
  const d = toDate(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return d.toLocaleString(locale === "hi" ? "hi-IN" : "en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

export function monthName(year: number, month: number, locale = "en"): string {
  const d = new Date(year, month - 1, 1);
  return d.toLocaleDateString(locale === "hi" ? "hi-IN" : "en-IN", {
    month: "long",
    year: "numeric",
  });
}
