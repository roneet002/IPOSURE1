"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { apiFetch } from "@/lib/admin-client";
import RichTextEditor from "@/components/admin/RichTextEditor";
import RowsEditor, { compactDetail, type DetailRow } from "@/components/admin/RowsEditor";
import { SURFACE_GROUPS, hiddenIds, type SurfaceGroup } from "@/lib/surfaces";
import { STATUS_HINT, statusFromDates } from "@/lib/ipo-status";

interface AdminIpo {
  id: number;
  name: string;
  slug: string;
  category: "mainboard" | "sme";
  status: "open" | "upcoming" | "closed" | "listed";
  industry: string | null;
  about: string | null;
  website: string | null;
  registrar: string | null;
  registrar_url: string | null;
  tag: string | null;
  price_min: number | null;
  price_max: number | null;
  lot_size: number | null;
  issue_size_cr: number | null;
  open_date: string | null;
  close_date: string | null;
  allotment_date: string | null;
  listing_date: string | null;
  drhp_filed: number;
  watchlist: number;
  seo_title: string | null;
  seo_description: string | null;
  promoter_pre: number | null;
  promoter_post: number | null;
  fresh_issue_cr: number | null;
  ofs_cr: number | null;
  revenue_cr: number | null;
  profit_cr: number | null;
  pe_ratio: number | null;
  rating: number | null;
  strengths: string | null;
  risks: string | null;
  /** Detail-page blocks ka JSON (ipo/[slug] page + home Deep-Dive isi se bharte hain). */
  detail_json?: string | null;
}

type Form = Record<string, string | boolean>;
type Detail = Record<string, unknown>;

const toForm = (ipo: AdminIpo): Form => ({
  name: ipo.name,
  slug: ipo.slug,
  category: ipo.category,
  status: ipo.status,
  industry: ipo.industry ?? "",
  about: ipo.about ?? "",
  website: ipo.website ?? "",
  registrar: ipo.registrar ?? "",
  registrar_url: ipo.registrar_url ?? "",
  tag: ipo.tag ?? "",
  price_min: ipo.price_min?.toString() ?? "",
  price_max: ipo.price_max?.toString() ?? "",
  lot_size: ipo.lot_size?.toString() ?? "",
  issue_size_cr: ipo.issue_size_cr?.toString() ?? "",
  open_date: ipo.open_date?.slice(0, 10) ?? "",
  close_date: ipo.close_date?.slice(0, 10) ?? "",
  allotment_date: ipo.allotment_date?.slice(0, 10) ?? "",
  listing_date: ipo.listing_date?.slice(0, 10) ?? "",
  drhp_filed: Boolean(ipo.drhp_filed),
  watchlist: Boolean(ipo.watchlist),
  seo_title: ipo.seo_title ?? "",
  seo_description: ipo.seo_description ?? "",
  promoter_pre: ipo.promoter_pre?.toString() ?? "",
  promoter_post: ipo.promoter_post?.toString() ?? "",
  fresh_issue_cr: ipo.fresh_issue_cr?.toString() ?? "",
  ofs_cr: ipo.ofs_cr?.toString() ?? "",
  revenue_cr: ipo.revenue_cr?.toString() ?? "",
  profit_cr: ipo.profit_cr?.toString() ?? "",
  pe_ratio: ipo.pe_ratio?.toString() ?? "",
  rating: ipo.rating?.toString() ?? "",
  strengths: ipo.strengths ?? "",
  risks: ipo.risks ?? "",
});

/** detail_json -> object; kharab/empty JSON par {} (public side blocks hide ho jaate hain). */
function parseDetail(raw: unknown): Detail {
  const s = typeof raw === "string" ? raw.trim() : "";
  if (!s) return {};
  try {
    const v = JSON.parse(s) as unknown;
    return v && typeof v === "object" && !Array.isArray(v) ? (v as Detail) : {};
  } catch {
    return {};
  }
}

const rows = (d: Detail, key: string): DetailRow[] => (Array.isArray(d[key]) ? (d[key] as DetailRow[]) : []);
const nestedRows = (d: Detail, key: string, group: string): DetailRow[] => {
  const holder = d[key] as Record<string, unknown> | undefined;
  return holder && Array.isArray(holder[group]) ? (holder[group] as DetailRow[]) : [];
};
/** Flat object block (detail.companyContact / detail.registrarContact / detail.applications). */
const flat = (d: Detail, key: string): Record<string, string> => {
  const obj = (d[key] ?? {}) as Record<string, unknown>;
  return Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, String(v ?? "")]));
};
const scalar = (d: Detail, key: string): string => {
  const v = d[key];
  return v === undefined || v === null ? "" : String(v);
};

/** block 0 ka result — khaali hide map matlab key hi na ho (purani rows jaisa behavior). */
const withHide = (d: Detail, hide: Record<string, string[]>): Detail => {
  const out = { ...d };
  if (Object.keys(hide).length) out.hide = hide;
  else delete out.hide;
  return out;
};

export default function IpoEditPage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const [form, setForm] = useState<Form | null>(null);
  const [detail, setDetail] = useState<Detail>({});
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiFetch<AdminIpo[]>("/api/admin/ipos")
      .then((list) => {
        const ipo = list.find((i) => i.id === id);
        if (ipo) {
          setForm(toForm(ipo));
          setDetail(parseDetail(ipo.detail_json));
        } else setError("IPO not found");
      })
      .catch((e) => setError(e.message));
  }, [id]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    setMsg("");
    try {
      const payload = { ...form, detail_json: JSON.stringify(compactDetail(detail)) };
      await apiFetch(`/api/admin/ipos/${id}`, { method: "PUT", body: JSON.stringify(payload) });
      setDetail(compactDetail(detail));
      setMsg("Saved ✔ (calendar events synced)");
    } catch (err) {
      setMsg((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  const jsonSize = useMemo(() => JSON.stringify(compactDetail(detail)).length, [detail]);

  if (error && !form) {
    return (
      <div>
        <p className="text-sm font-bold text-loss">{error}</p>
        <Link href="/admin/ipos" className="admin-btn-ghost mt-4">← Back to IPOs</Link>
      </div>
    );
  }
  if (!form) return <p className="text-sm text-muted font-semibold">Loading…</p>;

  const set = (key: string, value: string | boolean) => setForm((f) => ({ ...f!, [key]: value }));
  const str = (key: string) => String(form[key] ?? "");
  const bool = (key: string) => Boolean(form[key]);
  /** Dates se aaj ka derived status — admin ko live dikhe ki IPO abhi kis slot me ginta he. */
  const derived = statusFromDates(str("open_date"), str("close_date"), str("listing_date"), str("status") as never);

  /** detail_json ke andar ek block/field update karta he (undefined = block hatao). */
  const patch = (key: string, value: unknown) =>
    setDetail((d) => {
      const next = { ...d };
      if (value === undefined || value === "" || (Array.isArray(value) && value.length === 0)) delete next[key];
      else next[key] = value;
      return next;
    });
  const patchGroup = (key: string, group: string, value: unknown) =>
    setDetail((d) => {
      const holder = { ...((d[key] as Record<string, unknown>) ?? {}) };
      if (value === undefined || value === "" || (Array.isArray(value) && value.length === 0)) delete holder[group];
      else holder[group] = value;
      if (Object.keys(holder).length === 0) {
        const next = { ...d };
        delete next[key];
        return next;
      }
      return { ...d, [key]: holder };
    });

  /** block 0: ek surface ka tick — visible = hide list se id hat jata he. */
  const toggleSurface = (group: SurfaceGroup, id: string, visible: boolean) =>
    setDetail((d) => {
      const hide: Record<string, string[]> = { ...((d.hide as Record<string, string[]>) ?? {}) };
      const cur = Array.isArray(hide[group]) ? hide[group] : [];
      const ids = visible ? cur.filter((x) => x !== id) : cur.includes(id) ? cur : [...cur, id];
      if (ids.length) hide[group] = ids;
      else delete hide[group];
      return withHide(d, hide);
    });
  /** "Show all" / "Hide all" — ek group ke saare surface ids ek saath. */
  const setAllHidden = (group: SurfaceGroup, ids: string[]) =>
    setDetail((d) => {
      const hide: Record<string, string[]> = { ...((d.hide as Record<string, string[]>) ?? {}) };
      if (ids.length) hide[group] = ids;
      else delete hide[group];
      return withHide(d, hide);
    });
  /** Nested flat block (detail.hero.* / detail.labels.*). */
  const patchNested = (key: string, field: string, value: string) => patchGroup(key, field, value);

  return (
    <div>
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <h1 className="font-black text-xl text-ink">Edit IPO — {str("name")}</h1>
        <Link href="/admin/ipos" className="admin-btn-ghost">← Back to list</Link>
      </div>
      {msg && <p className="text-sm font-bold text-gain mt-3">{msg}</p>}

      <form onSubmit={save} className="bg-white border border-line rounded-xl p-5 mt-4 grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <Field label="Name *"><input className="admin-input" value={str("name")} onChange={(e) => set("name", e.target.value)} required /></Field>
        <Field label="Slug"><input className="admin-input" value={str("slug")} onChange={(e) => set("slug", e.target.value)} /></Field>
        <Field label="Category">
          <select className="admin-input" value={str("category")} onChange={(e) => set("category", e.target.value)}>
            <option value="mainboard">Mainboard</option>
            <option value="sme">SME</option>
          </select>
        </Field>
        <Field label="Status (public side auto-derives from dates)">
          <select className="admin-input" value={str("status")} onChange={(e) => set("status", e.target.value)}>
            <option value="upcoming">Upcoming</option>
            <option value="open">Open</option>
            <option value="closed">Closed</option>
            <option value="listed">Listed</option>
          </select>
        </Field>
        <div className="-mt-1 rounded-lg border border-line bg-soft px-3 py-2 text-[11.5px] leading-relaxed sm:col-span-2 lg:col-span-3">
          <p className="font-bold text-ink">
            Aaj ke hisab se ye IPO = <span className="uppercase text-brand">{derived}</span>
          </p>
          <p className="text-muted">
            {STATUS_HINT[derived]}. Kaun se section / table me dikhega — block 0 (“Kahan dikhega”) se control karo.
          </p>
        </div>
        <Field label="Industry"><input className="admin-input" value={str("industry")} onChange={(e) => set("industry", e.target.value)} /></Field>
        <Field label="Tag (hot/new/trending/value/tech)"><input className="admin-input" value={str("tag")} onChange={(e) => set("tag", e.target.value)} /></Field>
        <Field label="Price min (₹)"><input className="admin-input" type="number" value={str("price_min")} onChange={(e) => set("price_min", e.target.value)} /></Field>
        <Field label="Price max (₹)"><input className="admin-input" type="number" value={str("price_max")} onChange={(e) => set("price_max", e.target.value)} /></Field>
        <Field label="Lot size"><input className="admin-input" type="number" value={str("lot_size")} onChange={(e) => set("lot_size", e.target.value)} /></Field>
        <Field label="Issue size (₹ Cr)"><input className="admin-input" type="number" value={str("issue_size_cr")} onChange={(e) => set("issue_size_cr", e.target.value)} /></Field>
        <Field label="Open date"><input className="admin-input" type="date" value={str("open_date")} onChange={(e) => set("open_date", e.target.value)} /></Field>
        <Field label="Close date"><input className="admin-input" type="date" value={str("close_date")} onChange={(e) => set("close_date", e.target.value)} /></Field>
        <Field label="Allotment date"><input className="admin-input" type="date" value={str("allotment_date")} onChange={(e) => set("allotment_date", e.target.value)} /></Field>
        <Field label="Listing date"><input className="admin-input" type="date" value={str("listing_date")} onChange={(e) => set("listing_date", e.target.value)} /></Field>
        <Field label="Registrar"><input className="admin-input" value={str("registrar")} onChange={(e) => set("registrar", e.target.value)} /></Field>
        <Field label="Registrar link (Check on Registrar)"><input className="admin-input" type="url" placeholder="https://…" value={str("registrar_url")} onChange={(e) => set("registrar_url", e.target.value)} /></Field>
        <Field label="Website"><input className="admin-input" value={str("website")} onChange={(e) => set("website", e.target.value)} /></Field>
        <Field label="About" full><RichTextEditor value={str("about")} onChange={(html) => set("about", html)} placeholder="About this IPO…" minHeight={140} /></Field>
        <Field label="SEO title"><input className="admin-input" value={str("seo_title")} onChange={(e) => set("seo_title", e.target.value)} /></Field>
        <Field label="SEO description" full><textarea className="admin-input" rows={2} value={str("seo_description")} onChange={(e) => set("seo_description", e.target.value)} /></Field>

        <div className="md:col-span-2 mt-2 border-t border-line pt-4">
          <p className="text-[11px] font-extrabold uppercase tracking-wide text-muted mb-3">
            Deep-Dive (home section) — khaali chhodo to dash dikhega
          </p>
          <div className="grid gap-3 md:grid-cols-4">
            <Field label="Promoter holding pre (%)"><input className="admin-input" type="number" step="0.1" value={str("promoter_pre")} onChange={(e) => set("promoter_pre", e.target.value)} /></Field>
            <Field label="Promoter holding post (%)"><input className="admin-input" type="number" step="0.1" value={str("promoter_post")} onChange={(e) => set("promoter_post", e.target.value)} /></Field>
            <Field label="Fresh issue (₹ Cr)"><input className="admin-input" type="number" step="0.1" value={str("fresh_issue_cr")} onChange={(e) => set("fresh_issue_cr", e.target.value)} /></Field>
            <Field label="Offer for sale (₹ Cr)"><input className="admin-input" type="number" step="0.1" value={str("ofs_cr")} onChange={(e) => set("ofs_cr", e.target.value)} /></Field>
            <Field label="Revenue (₹ Cr)"><input className="admin-input" type="number" step="0.1" value={str("revenue_cr")} onChange={(e) => set("revenue_cr", e.target.value)} /></Field>
            <Field label="Net profit (₹ Cr)"><input className="admin-input" type="number" step="0.1" value={str("profit_cr")} onChange={(e) => set("profit_cr", e.target.value)} /></Field>
            <Field label="P/E ratio"><input className="admin-input" type="number" step="0.1" value={str("pe_ratio")} onChange={(e) => set("pe_ratio", e.target.value)} /></Field>
            <Field label="Rating (0-5)"><input className="admin-input" type="number" step="0.1" min="0" max="5" value={str("rating")} onChange={(e) => set("rating", e.target.value)} /></Field>
            <Field label="Strengths (ek per line)" full><textarea className="admin-input" rows={3} value={str("strengths")} onChange={(e) => set("strengths", e.target.value)} /></Field>
            <Field label="Risks (ek per line)" full><textarea className="admin-input" rows={3} value={str("risks")} onChange={(e) => set("risks", e.target.value)} /></Field>
          </div>
        </div>

        {/* ------------------------------------------------------------------ detail page */}
        <div className="md:col-span-2 mt-2 border-t border-line pt-4">
          <p className="text-[11px] font-extrabold uppercase tracking-wide text-muted">
            IPO Detail Page — /ipo/&lt;slug&gt; ke sections
          </p>
          <p className="mt-1 text-[11.5px] leading-relaxed text-muted">
            Har block ka data alag-alag bharta he. Jo block khaali chhodo, IPO detail page aur home
            Deep-Dive me wo section apne aap hide ho jata he (khaali table kabhi nahi dikhate).
            Value missing ho to dash dikhega. <b className="text-ink">detail_json: {jsonSize} bytes</b>
          </p>

          <div className="mt-3 space-y-5">
            <div className="rounded-xl border border-brand/30 bg-[#fff8f5] p-3">
              <p className="text-[11.5px] font-bold uppercase tracking-wide text-ink">0 · Kahan dikhega (section-wise visibility)</p>
              <p className="mt-1 text-[11.5px] leading-relaxed text-muted">
                Tick = ye IPO us section / table / block me dikhega. Data bhara ho aur tick off ho,
                to wo section us IPO ke liye render nahi hota. Sab on chhodo to har jagah dikhega
                (default). Status dates se derive hota he — neeche live preview dekho.
              </p>
              <div className="mt-3 grid gap-3 lg:grid-cols-3">
                {SURFACE_GROUPS.map((g) => {
                  const hidden = hiddenIds(detail, g.group);
                  return (
                    <div key={g.group} className="rounded-lg border border-line bg-white p-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[11px] font-extrabold uppercase tracking-wide text-ink">{g.title}</p>
                        <span className="flex gap-1.5">
                          <button type="button" className="text-[10px] font-extrabold uppercase text-brand hover:underline" onClick={() => setAllHidden(g.group, [])}>
                            Show all
                          </button>
                          <button type="button" className="text-[10px] font-extrabold uppercase text-muted hover:underline" onClick={() => setAllHidden(g.group, g.surfaces.map((s) => s.id))}>
                            Hide all
                          </button>
                        </span>
                      </div>
                      <p className="mt-0.5 text-[10.5px] text-muted">{g.note}</p>
                      <div className="mt-2 space-y-1.5">
                        {g.surfaces.map((s) => {
                          const on = !hidden.includes(s.id);
                          return (
                            <label key={s.id} className="flex cursor-pointer items-start gap-2 text-[11.5px] leading-snug">
                              <input
                                type="checkbox"
                                checked={on}
                                onChange={(e) => toggleSurface(g.group, s.id, e.target.checked)}
                                className="mt-0.5 size-3.5 shrink-0 accent-[#dc2626]"
                              />
                              <span className={on ? "font-bold text-ink" : "font-semibold text-muted line-through"}>
                                {s.label}
                                {s.needs ? <span className="ml-1 font-semibold text-muted">· {s.needs}</span> : null}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl border border-line p-3">
              <p className="text-[11.5px] font-bold uppercase tracking-wide text-ink">1 · Subscription details (category-wise bars)</p>
              <RowsEditor
                label="Categories"
                hint="Times me multiple likho, e.g. 23.03x"
                addLabel="Add category"
                columns={[
                  { key: "category", label: "Category", placeholder: "QIBs / NIIs / RIIs / sHNI / bHNI / Employee / Total" },
                  { key: "times", label: "Times", placeholder: "23.03x", className: "max-w-[160px]" },
                ]}
                rows={rows(detail, "subscription")}
                onChange={(r) => patch("subscription", r)}
              />
              <div className="mt-3 grid gap-3 md:grid-cols-2">
                <Field label="Subscription note (bars ke neeche)"><textarea className="admin-input" rows={2} value={scalar(detail, "subscriptionNote")} onChange={(e) => patch("subscriptionNote", e.target.value)} /></Field>
                <Field label="Status intro (day-wise table se pehle)"><textarea className="admin-input" rows={2} value={scalar(detail, "statusIntro")} onChange={(e) => patch("statusIntro", e.target.value)} /></Field>
              </div>
            </div>

            <div className="rounded-xl border border-line p-3">
              <p className="text-[11.5px] font-bold uppercase tracking-wide text-ink">2 · IPO details (key-value card)</p>
              <RowsEditor
                label="Terms"
                addLabel="Add term"
                columns={[
                  { key: "label", label: "Label", placeholder: "Face value" },
                  { key: "value", label: "Value", placeholder: "₹10 per share" },
                ]}
                rows={rows(detail, "keyValues")}
                onChange={(r) => patch("keyValues", r)}
              />
            </div>

            <div className="rounded-xl border border-line p-3">
              <p className="text-[11.5px] font-bold uppercase tracking-wide text-ink">3 · Market lot size + documents</p>
              <RowsEditor
                label="Lot ladder"
                hint="Retail/sHNI/bHNI ke min-max application rows"
                addLabel="Add row"
                columns={[
                  { key: "application", label: "Application", placeholder: "Retail (Minimum)" },
                  { key: "lots", label: "Lots", type: "number", className: "max-w-[110px]" },
                  { key: "shares", label: "Shares", placeholder: "2,60,000" },
                  { key: "amount", label: "Amount", placeholder: "₹1,48,20,000" },
                ]}
                rows={rows(detail, "lots")}
                onChange={(r) => patch("lots", r)}
              />
              <div className="mt-3">
                <Field label="Lot intro (optional)"><input className="admin-input" value={scalar(detail, "lotIntro")} onChange={(e) => patch("lotIntro", e.target.value)} /></Field>
              </div>
              <div className="mt-3">
                <RowsEditor
                  label="Documents"
                  hint="URL khaali chhodo to sirf label dikhega"
                  addLabel="Add document"
                  columns={[
                    { key: "label", label: "Label", placeholder: "DRHP" },
                    { key: "url", label: "URL", placeholder: "https://…" },
                  ]}
                  rows={rows(detail, "documents")}
                  onChange={(r) => patch("documents", r)}
                />
              </div>
            </div>

            <div className="rounded-xl border border-line p-3">
              <p className="text-[11.5px] font-bold uppercase tracking-wide text-ink">4 · Reservation (table + pie)</p>
              <div className="mb-3">
                <Field label="Reservation intro"><textarea className="admin-input" rows={2} value={scalar(detail, "reservationIntro")} onChange={(e) => patch("reservationIntro", e.target.value)} /></Field>
              </div>
              <RowsEditor
                label="Categories"
                hint="Percent = pie ka slice; Sub-row = bHNI/sHNI jaisa indent"
                addLabel="Add category"
                columns={[
                  { key: "category", label: "Category", placeholder: "QIB Shares Offered" },
                  { key: "sharesOffered", label: "Shares Offered", placeholder: "1,32,00,000" },
                  { key: "maxAllottees", label: "Max Allottees", placeholder: "—" },
                  { key: "percent", label: "%", type: "number", className: "max-w-[100px]" },
                  { key: "indent", label: "Sub-row", type: "checkbox" },
                ]}
                rows={rows(detail, "reservation")}
                onChange={(r) => patch("reservation", r)}
              />
              <div className="mt-3">
                <Field label="Total row (shares)"><input className="admin-input" value={scalar(detail, "reservationTotal")} onChange={(e) => patch("reservationTotal", e.target.value)} /></Field>
              </div>
            </div>

            <div className="rounded-xl border border-line p-3">
              <p className="text-[11.5px] font-bold uppercase tracking-wide text-ink">5 · Subscription status (day-wise)</p>
              <RowsEditor
                label="Days"
                addLabel="Add day"
                columns={[
                  { key: "day", label: "Day", placeholder: "Day 1" },
                  { key: "asOn", label: "As on", placeholder: "31 Dec 2026, 16:45" },
                  { key: "qib", label: "QIB", placeholder: "18.42x" },
                  { key: "nii", label: "NII", placeholder: "20.11x" },
                  { key: "bhni", label: "bHNI", placeholder: "26.4x" },
                  { key: "shni", label: "sHNI", placeholder: "12.8x" },
                  { key: "retail", label: "Retail", placeholder: "5.9x" },
                  { key: "total", label: "Total", placeholder: "11.2x" },
                ]}
                rows={rows(detail, "statusDays")}
                onChange={(r) => patch("statusDays", r)}
              />
              <div className="mt-3 grid gap-3 md:grid-cols-4">
                <Field label="Applications — total"><input className="admin-input" value={flat(detail, "applications").total ?? ""} onChange={(e) => patchGroup("applications", "total", e.target.value)} /></Field>
                <Field label="Applications — bHNI"><input className="admin-input" value={flat(detail, "applications").bhni ?? ""} onChange={(e) => patchGroup("applications", "bhni", e.target.value)} /></Field>
                <Field label="Applications — sHNI"><input className="admin-input" value={flat(detail, "applications").shni ?? ""} onChange={(e) => patchGroup("applications", "shni", e.target.value)} /></Field>
                <Field label="Applications — Retail"><input className="admin-input" value={flat(detail, "applications").retail ?? ""} onChange={(e) => patchGroup("applications", "retail", e.target.value)} /></Field>
                <Field label="Status note (table ke neeche)" full><input className="admin-input" value={scalar(detail, "statusNote")} onChange={(e) => patch("statusNote", e.target.value)} /></Field>
              </div>
            </div>

            <div className="rounded-xl border border-line p-3">
              <p className="text-[11.5px] font-bold uppercase tracking-wide text-ink">6 · Valuations</p>
              <div className="space-y-3">
                <RowsEditor
                  label="Earnings"
                  addLabel="Add metric"
                  columns={[
                    { key: "label", label: "Label", placeholder: "EPS (Post Issue)" },
                    { key: "value", label: "Value", placeholder: "₹4.2" },
                  ]}
                  rows={nestedRows(detail, "valuations", "earnings")}
                  onChange={(r) => patchGroup("valuations", "earnings", r)}
                />
                <RowsEditor
                  label="Returns"
                  addLabel="Add metric"
                  columns={[
                    { key: "label", label: "Label", placeholder: "ROE (%)" },
                    { key: "value", label: "Value", placeholder: "18.4" },
                  ]}
                  rows={nestedRows(detail, "valuations", "returns")}
                  onChange={(r) => patchGroup("valuations", "returns", r)}
                />
                <RowsEditor
                  label="Fundamentals"
                  addLabel="Add metric"
                  columns={[
                    { key: "label", label: "Label", placeholder: "Debt / Equity" },
                    { key: "value", label: "Value", placeholder: "0.42" },
                  ]}
                  rows={nestedRows(detail, "valuations", "fundamentals")}
                  onChange={(r) => patchGroup("valuations", "fundamentals", r)}
                />
                <Field label="Valuations note"><input className="admin-input" value={scalar(detail, "valuationsNote")} onChange={(e) => patch("valuationsNote", e.target.value)} /></Field>
              </div>
            </div>

            <div className="rounded-xl border border-line p-3">
              <p className="text-[11.5px] font-bold uppercase tracking-wide text-ink">7 · Financials (₹ Cr, grouped bar chart)</p>
              <RowsEditor
                label="Periods"
                hint="Numbers ₹ Crore me — chart inhi values se banta he"
                addLabel="Add period"
                columns={[
                  { key: "period", label: "Period", placeholder: "31-Mar-25" },
                  { key: "totalAssets", label: "Total Assets", type: "number" },
                  { key: "totalRevenue", label: "Revenue", type: "number" },
                  { key: "pat", label: "PAT", type: "number" },
                  { key: "netWorth", label: "Net Worth", type: "number" },
                  { key: "reserves", label: "Reserves", type: "number" },
                  { key: "borrowing", label: "Borrowing", type: "number" },
                ]}
                rows={rows(detail, "financials")}
                onChange={(r) => patch("financials", r)}
              />
              <div className="mt-3">
                <Field label="Financials note"><input className="admin-input" value={scalar(detail, "financialsNote")} onChange={(e) => patch("financialsNote", e.target.value)} /></Field>
              </div>
            </div>

            <div className="rounded-xl border border-line p-3">
              <p className="text-[11.5px] font-bold uppercase tracking-wide text-ink">8 · Objective, promoters &amp; peers</p>
              <div className="grid gap-3 md:grid-cols-3">
                <Field label="Promoter holding pre (text, e.g. 100%)" full><input className="admin-input" value={scalar(detail, "promoterPre")} onChange={(e) => patch("promoterPre", e.target.value)} /></Field>
                <Field label="Promoter holding post (text)" full><input className="admin-input" value={scalar(detail, "promoterPost")} onChange={(e) => patch("promoterPost", e.target.value)} /></Field>
                <Field label="Promoter text" full><textarea className="admin-input" rows={3} value={scalar(detail, "promotersText")} onChange={(e) => patch("promotersText", e.target.value)} /></Field>
              </div>
              <div className="mt-3">
                <RowsEditor
                  label="Issue objectives"
                  hint="Ye bullets home Deep-Dive ke 'Objective of the IPO' tab + detail page ke usi block me dikhte hain"
                  addLabel="Add objective"
                  columns={[{ key: "objective", label: "Objective", type: "textarea", placeholder: "Capital expenditure for…" }]}
                  rows={rows(detail, "objectives").map((r) => ({ objective: String((r as DetailRow).objective ?? (r as unknown as string)) }))}
                  onChange={(r) => patch("objectives", r.map((x) => String(x.objective ?? "")).filter(Boolean))}
                />
              </div>
              <div className="mt-3">
                <RowsEditor
                  label="Peers comparison"
                  hint="MoneyNaama ke doosre IPOs/sectors ke indicative figures"
                  addLabel="Add peer"
                  columns={[
                    { key: "name", label: "Company", placeholder: "Peer name" },
                    { key: "pb", label: "P/B", placeholder: "4.2" },
                    { key: "pe", label: "P/E", placeholder: "38.5" },
                    { key: "ronw", label: "RoNW", placeholder: "21.4%" },
                    { key: "revenue", label: "Revenue (Cr)", placeholder: "1,240" },
                  ]}
                  rows={rows(detail, "peers")}
                  onChange={(r) => patch("peers", r)}
                />
              </div>
            </div>

            <div className="rounded-xl border border-line p-3">
              <p className="text-[11.5px] font-bold uppercase tracking-wide text-ink">9 · Contacts &amp; FAQs</p>
              <div className="grid gap-3 lg:grid-cols-2">
                <ContactFields
                  title="Company contact"
                  value={flat(detail, "companyContact")}
                  onChange={(v) => patch("companyContact", Object.values(v).some((s) => s.trim()) ? v : undefined)}
                />
                <ContactFields
                  title="Registrar contact"
                  value={flat(detail, "registrarContact")}
                  onChange={(v) => patch("registrarContact", Object.values(v).some((s) => s.trim()) ? v : undefined)}
                />
              </div>
              <div className="mt-3">
                <RowsEditor
                  label="IPO FAQs"
                  addLabel="Add FAQ"
                  columns={[
                    { key: "q", label: "Question", placeholder: "What is the price band?" },
                    { key: "a", label: "Answer", type: "textarea", placeholder: "The price band is ₹…" },
                  ]}
                  rows={rows(detail, "faqs")}
                  onChange={(r) => patch("faqs", r)}
                />
              </div>
            </div>

            <div className="rounded-xl border border-line p-3">
              <p className="text-[11.5px] font-bold uppercase tracking-wide text-ink">10 · Detail page copy (labels + hero)</p>
              <p className="mt-1 text-[11.5px] leading-relaxed text-muted">
                Ye sab khaali chhodo to default labels (language files se) lagenge. Bharo to sirf isi IPO ke
                liye wo text badal jata he — jaise exchange ka naam ya “Related IPOs” ka heading.
              </p>
              <div className="mt-3 grid gap-3 md:grid-cols-3">
                <Field label="Hero eyebrow (default: industry)"><input className="admin-input" value={flat(detail, "hero").eyebrow ?? ""} onChange={(e) => patchNested("hero", "eyebrow", e.target.value)} /></Field>
                <Field label="Hero title (default: name + IPO)"><input className="admin-input" value={flat(detail, "hero").title ?? ""} onChange={(e) => patchNested("hero", "title", e.target.value)} /></Field>
                <Field label="Listing venue / exchange"><input className="admin-input" placeholder="BSE, NSE" value={flat(detail, "labels").exchange ?? ""} onChange={(e) => patchNested("labels", "exchange", e.target.value)} /></Field>
                <Field label="Hero subtitle (default: about)" full><textarea className="admin-input" rows={2} value={flat(detail, "hero").sub ?? ""} onChange={(e) => patchNested("hero", "sub", e.target.value)} /></Field>
                <Field label="Related strip heading"><input className="admin-input" placeholder="Related IPOs" value={flat(detail, "labels").related ?? ""} onChange={(e) => patchNested("labels", "related", e.target.value)} /></Field>
                <Field label="Related cards (1-6)"><input className="admin-input" type="number" min="1" max="6" value={scalar(detail, "relatedCount")} onChange={(e) => patch("relatedCount", e.target.value === "" ? undefined : Number(e.target.value))} /></Field>
                <Field label="Performance block heading"><input className="admin-input" placeholder="Performance" value={flat(detail, "labels").performance ?? ""} onChange={(e) => patchNested("labels", "performance", e.target.value)} /></Field>
                <Field label="Label: Issue price"><input className="admin-input" value={flat(detail, "labels").issuePrice ?? ""} onChange={(e) => patchNested("labels", "issuePrice", e.target.value)} /></Field>
                <Field label="Label: Listing price"><input className="admin-input" value={flat(detail, "labels").listingPrice ?? ""} onChange={(e) => patchNested("labels", "listingPrice", e.target.value)} /></Field>
                <Field label="Label: Listing gain"><input className="admin-input" value={flat(detail, "labels").listingGain ?? ""} onChange={(e) => patchNested("labels", "listingGain", e.target.value)} /></Field>
                <Field label="Label: Current price"><input className="admin-input" value={flat(detail, "labels").currentPrice ?? ""} onChange={(e) => patchNested("labels", "currentPrice", e.target.value)} /></Field>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-6 sm:col-span-2 lg:col-span-3">
          <label className="flex items-center gap-2 text-sm font-bold text-ink">
            <input type="checkbox" checked={bool("drhp_filed")} onChange={(e) => set("drhp_filed", e.target.checked)} /> DRHP filed
          </label>
          <label className="flex items-center gap-2 text-sm font-bold text-ink">
            <input type="checkbox" checked={bool("watchlist")} onChange={(e) => set("watchlist", e.target.checked)} /> Watchlist
          </label>
          <button type="submit" disabled={saving} className="admin-btn ml-auto">{saving ? "Saving..." : "Save changes"}</button>
        </div>
      </form>
    </div>
  );
}

function Field({ label, children, full }: { label: string; children: React.ReactNode; full?: boolean }) {
  return (
    <div className={full ? "sm:col-span-2 lg:col-span-3" : ""}>
      <label className="admin-label">{label}</label>
      {children}
    </div>
  );
}

/** Company / registrar contact ka fixed 5-field form (detail_json.companyContact). */
function ContactFields({
  title,
  value,
  onChange,
}: {
  title: string;
  value: Record<string, string>;
  onChange: (v: Record<string, string>) => void;
}) {
  const cols: [string, string][] = [
    ["name", "Name / firm"],
    ["phone", "Phone"],
    ["email", "Email"],
    ["website", "Website"],
    ["address", "Address"],
  ];
  return (
    <div className="min-w-0">
      <label className="admin-label">{title}</label>
      <div className="mt-1 space-y-2">
        {cols.map(([k, l]) => (
          <div key={k}>
            <span className="block text-[10px] font-extrabold uppercase tracking-wide text-muted">{l}</span>
            <input
              className="admin-input"
              type={k === "email" ? "email" : k === "website" ? "url" : "text"}
              value={value[k] ?? ""}
              onChange={(e) => onChange({ ...value, [k]: e.target.value })}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
