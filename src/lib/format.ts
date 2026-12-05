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
