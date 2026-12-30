"use client";

/**
 * Admin ka repeatable-row editor — `ipos.detail_json` ke table blocks
 * (subscription / IPO details / lot size / documents / reservation / day-wise status /
 * financials / peers / FAQs / contacts) edit karne ke liye.
 *
 * Rows parent ke parsed `detail` object se aati hain aur wapas object me jaati hain;
 * component khud state nahi rakhta (controlled), isliye JSON kabhi out-of-sync nahi hota.
 * Number columns me sirf valid number store hota he — beech-typing ("1.") par input
 * freeze nahi hota. Khaali rows serialization par drop ho jaati hain.
 */

export interface RowColumn {
  key: string;
  label: string;
  type?: "text" | "number" | "textarea" | "checkbox";
  placeholder?: string;
  /** Tailwind width hint for the cell. */
  className?: string;
}

export type DetailRow = Record<string, string | number | boolean>;

export default function RowsEditor({
  label,
  hint,
  columns,
  rows,
  onChange,
  addLabel = "Add row",
}: {
  label: string;
  hint?: string;
  columns: RowColumn[];
  rows: DetailRow[];
  onChange: (rows: DetailRow[]) => void;
  addLabel?: string;
}) {
  const patch = (i: number, col: RowColumn, raw: string | boolean) => {
    const next = rows.slice();
    const row: DetailRow = { ...next[i] };
    if (col.type === "number") {
      const v = String(raw);
      const n = Number(v);
      row[col.key] = v !== "" && Number.isFinite(n) ? n : v;
    } else if (col.type === "checkbox") {
      row[col.key] = Boolean(raw);
    } else {
      row[col.key] = String(raw);
    }
    next[i] = row;
    onChange(next);
  };

  const blank = () => {
    const row: DetailRow = {};
    for (const c of columns) row[c.key] = c.type === "checkbox" ? false : "";
    return row;
  };

  return (
    <div className="sm:col-span-2 lg:col-span-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <label className="admin-label mb-0">{label}</label>
        {hint && <p className="text-[11px] text-muted">{hint}</p>}
      </div>

      <div className="mt-2 space-y-2">
        {rows.length === 0 ? (
          <p className="rounded-lg border border-dashed border-line bg-soft px-3 py-2 text-[11.5px] font-semibold text-muted">
            Khaali — is block ka data nahi bhara, public page par ye section hide rahega.
          </p>
        ) : (
          rows.map((row, i) => (
            <div key={i} className="rounded-lg border border-line bg-soft p-2.5">
              <div className="flex flex-wrap items-end gap-2">
                {columns.map((c) => {
                  const v = row[c.key];
                  if (c.type === "checkbox") {
                    return (
                      <label key={c.key} className={`flex items-center gap-1.5 text-[11.5px] font-bold text-ink ${c.className ?? ""}`}>
                        <input
                          type="checkbox"
                          checked={Boolean(v)}
                          onChange={(e) => patch(i, c, e.target.checked)}
                          className="size-4 accent-[#dc2626]"
                        />
                        {c.label}
                      </label>
                    );
                  }
                  const input =
                    c.type === "textarea" ? (
                      <textarea
                        className={`admin-input ${c.className ?? "flex-1 min-w-[220px]"}`}
                        rows={2}
                        placeholder={c.placeholder}
                        value={String(v ?? "")}
                        onChange={(e) => patch(i, c, e.target.value)}
                      />
                    ) : (
                      <input
                        className={`admin-input ${c.className ?? "flex-1 min-w-[130px]"}`}
                        type={c.type === "number" ? "number" : "text"}
                        step={c.type === "number" ? "any" : undefined}
                        placeholder={c.placeholder}
                        value={String(v ?? "")}
                        onChange={(e) => patch(i, c, e.target.value)}
                      />
                    );
                  return (
                    <div key={c.key} className={`min-w-0 ${c.className ?? "flex-1 min-w-[130px]"}`}>
                      <span className="block text-[10px] font-extrabold uppercase tracking-wide text-muted">{c.label}</span>
                      {input}
                    </div>
                  );
                })}
                <button
                  type="button"
                  onClick={() => onChange(rows.filter((_, j) => j !== i))}
                  className="admin-btn-danger shrink-0"
                  aria-label={`Remove ${label} row ${i + 1}`}
                >
                  ✕
                </button>
              </div>
            </div>
          ))
        )}

        <button type="button" onClick={() => onChange([...rows, blank()])} className="admin-btn-ghost">
          + {addLabel}
        </button>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- serialization */

/**
 * Detail object ko public page ke shape me laata he: khaali rows/strings/arrays drop,
 * numbers clean. Sab blocks optional — jo bachta hai wahi JSON me jata he.
 */
export function compactDetail(input: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  const str = (v: unknown) => (typeof v === "string" ? v.trim() : v === undefined || v === null ? "" : String(v));

  const rows = (key: string, keep: string[], boolKeys: string[] = []): Record<string, unknown>[] | null => {
    const raw = input[key];
    if (!Array.isArray(raw)) return null;
    const list = raw
      .map((r) => {
        const row: Record<string, unknown> = {};
        for (const k of keep) {
          const v = (r as DetailRow)?.[k];
          if (boolKeys.includes(k)) {
            if (v) row[k] = true;
          } else if (typeof v === "number") {
            row[k] = v;
          } else {
            const s = str(v);
            if (s) row[k] = s;
          }
        }
        return row;
      })
      .filter((r) => Object.keys(r).length > 0);
    return list.length ? list : null;
  };

  const text = (key: string) => {
    const s = str(input[key]);
    if (s) out[key] = s;
  };

  text("subscriptionNote");
  text("lotIntro");
  text("reservationIntro");
  text("statusIntro");
  text("statusNote");
  text("valuationsNote");
  text("financialsNote");
  text("promotersText");
  text("promoterPre");
  text("promoterPost");

  const sub = rows("subscription", ["category", "times"]);
  if (sub) out.subscription = sub;
  const kv = rows("keyValues", ["label", "value"]);
  if (kv) out.keyValues = kv;
  const lots = rows("lots", ["application", "lots", "shares", "amount"]);
  if (lots) out.lots = lots;
  const docs = rows("documents", ["label", "url"]);
  if (docs) out.documents = docs;

  const res = rows("reservation", ["category", "sharesOffered", "maxAllottees", "percent", "indent"], ["indent"]);
  if (res) out.reservation = res;
  text("reservationTotal");

  const days = rows("statusDays", ["day", "asOn", "qib", "nii", "bhni", "shni", "retail", "total"]);
  if (days) out.statusDays = days;

  const appsRaw = input.applications as Record<string, unknown> | undefined;
  if (appsRaw) {
    const apps: Record<string, string> = {};
    for (const k of ["total", "bhni", "shni", "retail"]) {
      const s = str(appsRaw[k]);
      if (s) apps[k] = s;
    }
    if (Object.keys(apps).length) out.applications = apps;
  }

  const valRaw = input.valuations as Record<string, unknown> | undefined;
  if (valRaw) {
    const val: Record<string, unknown> = {};
    for (const g of ["earnings", "returns", "fundamentals"]) {
      const arr = Array.isArray(valRaw[g]) ? valRaw[g] : [];
      const list = (arr as DetailRow[])
        .map((r) => {
          const label = str(r.label);
          const value = str(r.value);
          return label || value ? { label: label || "—", value: value || "—" } : null;
        })
        .filter(Boolean);
      if (list.length) val[g] = list;
    }
    if (Object.keys(val).length) out.valuations = val;
  }

  const fin = rows("financials", ["period", "totalAssets", "totalRevenue", "pat", "netWorth", "reserves", "borrowing"]);
  if (fin) out.financials = fin;

  if (Array.isArray(input.objectives)) {
    const list = (input.objectives as unknown[]).map(str).filter(Boolean);
    if (list.length) out.objectives = list;
  }

  const peers = rows("peers", ["name", "pb", "pe", "ronw", "revenue"]);
  if (peers) out.peers = peers;

  for (const key of ["companyContact", "registrarContact"] as const) {
    const c = input[key] as Record<string, unknown> | undefined;
    if (!c) continue;
    const obj: Record<string, string> = {};
    for (const k of ["name", "phone", "email", "website", "address"]) {
      const s = str(c[k]);
      if (s) obj[k] = s;
    }
    if (Object.keys(obj).length) out[key] = obj;
  }

  const faqs = rows("faqs", ["q", "a"]);
  if (faqs) out.faqs = faqs;

  // "Kahan dikhega": sirf chhupe hue ids ki non-empty list hi JSON me jati he.
  const hide = input.hide as Record<string, unknown> | undefined;
  if (hide) {
    const cleaned: Record<string, string[]> = {};
    for (const g of ["home", "detail", "table"] as const) {
      const raw = hide[g];
      const ids = Array.isArray(raw) ? raw.map((x) => String(x).trim()).filter(Boolean) : [];
      if (ids.length) cleaned[g] = ids;
    }
    if (Object.keys(cleaned).length) out.hide = cleaned;
  }

  // Detail page ka per-IPO copy: hero + fixed labels (block 10).
  const hero = input.hero as Record<string, unknown> | undefined;
  if (hero) {
    const obj: Record<string, string> = {};
    for (const k of ["eyebrow", "title", "sub"]) {
      const s = str(hero[k]);
      if (s) obj[k] = s;
    }
    if (Object.keys(obj).length) out.hero = obj;
  }
  const labels = input.labels as Record<string, unknown> | undefined;
  if (labels) {
    const obj: Record<string, string> = {};
    for (const k of ["related", "performance", "issuePrice", "listingPrice", "listingGain", "currentPrice", "exchange"]) {
      const s = str(labels[k]);
      if (s) obj[k] = s;
    }
    if (Object.keys(obj).length) out.labels = obj;
  }
  const rc = Number(input.relatedCount);
  if (Number.isFinite(rc) && rc > 0) out.relatedCount = Math.min(6, Math.round(rc));

  return out;
}
