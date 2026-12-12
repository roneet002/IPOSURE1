"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch, useRole } from "@/lib/admin-client";
import RichTextEditor from "@/components/admin/RichTextEditor";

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
  gmp: number | null;
  sub_total: number | null;
}

const EMPTY_FORM = {
  name: "", slug: "", category: "mainboard", industry: "", about: "", website: "", registrar: "", registrar_url: "",
  tag: "", price_min: "", price_max: "", lot_size: "", issue_size_cr: "",
  open_date: "", close_date: "", allotment_date: "", listing_date: "",
  status: "upcoming", drhp_filed: false, watchlist: false, seo_title: "", seo_description: "",
};

export default function IposAdminPage() {
  const role = useRole();
  const [ipos, setIpos] = useState<AdminIpo[]>([]);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  function load() {
    apiFetch<AdminIpo[]>("/api/admin/ipos").then(setIpos).catch((e) => setError(e.message));
  }
  useEffect(load, []);

  function set<K extends keyof typeof EMPTY_FORM>(key: K, value: (typeof EMPTY_FORM)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg("");
    try {
      await apiFetch("/api/admin/ipos", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setMsg("IPO saved ✔");
      setForm(EMPTY_FORM);
      setShowForm(false);
      load();
    } catch (err) {
      setMsg((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function remove(id: number, name: string) {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try {
      await apiFetch(`/api/admin/ipos/${id}`, { method: "DELETE" });
      load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  const isEditor = role === "editor";
  const dateCell = (a: string | null, b: string | null) =>
    a || b ? `${a?.slice(0, 10) ?? "—"} → ${b?.slice(0, 10) ?? "—"}` : "—";

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-black text-xl text-ink">IPOs</h1>
          <p className="text-sm text-muted mt-1">Mainboard + SME — add, edit, delete.</p>
        </div>
        <button className="admin-btn" onClick={() => setShowForm((v) => !v)}>
          {showForm ? "Close form ✕" : "+ Add IPO"}
        </button>
      </div>
      {error && <p className="text-sm font-bold text-loss mt-3">{error}</p>}
      {msg && <p className="text-sm font-bold text-gain mt-3">{msg}</p>}

      {showForm && (
        <form onSubmit={create} className="bg-white border border-line rounded-xl p-5 mt-4 grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <Field label="Name *">
            <input className="admin-input" value={form.name} onChange={(e) => set("name", e.target.value)} required />
          </Field>
          <Field label="Slug (auto if empty)">
            <input className="admin-input" value={form.slug} onChange={(e) => set("slug", e.target.value)} placeholder="company-name" />
          </Field>
          <Field label="Category">
            <select className="admin-input" value={form.category} onChange={(e) => set("category", e.target.value as "mainboard" | "sme")}>
              <option value="mainboard">Mainboard</option>
              <option value="sme">SME</option>
            </select>
          </Field>
          <Field label="Status">
            <select className="admin-input" value={form.status} onChange={(e) => set("status", e.target.value as AdminIpo["status"])}>
              <option value="upcoming">Upcoming</option>
              <option value="open">Open</option>
              <option value="closed">Closed</option>
              <option value="listed">Listed</option>
            </select>
          </Field>
          <Field label="Industry">
            <input className="admin-input" value={form.industry} onChange={(e) => set("industry", e.target.value)} />
          </Field>
          <Field label="Tag (hot/new/trending/value/tech)">
            <input className="admin-input" value={form.tag} onChange={(e) => set("tag", e.target.value)} />
          </Field>
          <Field label="Price min (₹)">
            <input className="admin-input" type="number" value={form.price_min} onChange={(e) => set("price_min", e.target.value)} />
          </Field>
          <Field label="Price max (₹)">
            <input className="admin-input" type="number" value={form.price_max} onChange={(e) => set("price_max", e.target.value)} />
          </Field>
          <Field label="Lot size">
            <input className="admin-input" type="number" value={form.lot_size} onChange={(e) => set("lot_size", e.target.value)} />
          </Field>
          <Field label="Issue size (₹ Cr)">
            <input className="admin-input" type="number" value={form.issue_size_cr} onChange={(e) => set("issue_size_cr", e.target.value)} />
          </Field>
          <Field label="Open date">
            <input className="admin-input" type="date" value={form.open_date} onChange={(e) => set("open_date", e.target.value)} />
          </Field>
          <Field label="Close date">
            <input className="admin-input" type="date" value={form.close_date} onChange={(e) => set("close_date", e.target.value)} />
          </Field>
          <Field label="Allotment date">
            <input className="admin-input" type="date" value={form.allotment_date} onChange={(e) => set("allotment_date", e.target.value)} />
          </Field>
          <Field label="Listing date">
            <input className="admin-input" type="date" value={form.listing_date} onChange={(e) => set("listing_date", e.target.value)} />
          </Field>
          <Field label="Registrar">
            <input className="admin-input" value={form.registrar} onChange={(e) => set("registrar", e.target.value)} />
          </Field>
          <Field label="Registrar link (Check on Registrar)">
            <input className="admin-input" type="url" value={form.registrar_url} onChange={(e) => set("registrar_url", e.target.value)} placeholder="https://..." />
          </Field>
          <Field label="Website">
            <input className="admin-input" value={form.website} onChange={(e) => set("website", e.target.value)} placeholder="https://..." />
          </Field>
          <Field label="About" full>
            <RichTextEditor value={form.about} onChange={(html) => set("about", html)} placeholder="About this IPO…" minHeight={120} />
          </Field>
          <Field label="SEO title">
            <input className="admin-input" value={form.seo_title} onChange={(e) => set("seo_title", e.target.value)} />
          </Field>
          <Field label="SEO description" full>
            <textarea className="admin-input" rows={2} value={form.seo_description} onChange={(e) => set("seo_description", e.target.value)} />
          </Field>
          <div className="flex items-center gap-6 sm:col-span-2 lg:col-span-3">
            <label className="flex items-center gap-2 text-sm font-bold text-ink">
              <input type="checkbox" checked={form.drhp_filed} onChange={(e) => set("drhp_filed", e.target.checked)} />
              DRHP filed
            </label>
            <label className="flex items-center gap-2 text-sm font-bold text-ink">
              <input type="checkbox" checked={form.watchlist} onChange={(e) => set("watchlist", e.target.checked)} />
              Watchlist
            </label>
            <button type="submit" disabled={saving} className="admin-btn ml-auto">
              {saving ? "Saving..." : "Save IPO"}
            </button>
          </div>
        </form>
      )}

      <div className="bg-white border border-line rounded-xl mt-5 overflow-x-auto">
        <table className="w-full text-[13px] min-w-[900px]">
          <thead>
            <tr className="text-left text-[11px] uppercase tracking-wide text-muted border-b border-line">
              <th className="px-4 py-3">IPO</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Price band</th>
              <th className="px-4 py-3">Dates</th>
              <th className="px-4 py-3">GMP</th>
              <th className="px-4 py-3">Sub</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {ipos.map((ipo) => (
              <tr key={ipo.id} className="hover:bg-soft/60">
                <td className="px-4 py-3">
                  <p className="font-extrabold text-ink">{ipo.name}</p>
                  <p className="text-[11px] text-muted font-semibold">{ipo.category.toUpperCase()}</p>
                </td>
                <td className="px-4 py-3">
                  <span className={`tag-badge ${ipo.status === "open" ? "bg-gain/10 text-gain" : ipo.status === "listed" ? "bg-navy text-white" : "bg-[#FFF3E0] text-[#E65100]"}`}>
                    {ipo.status.toUpperCase()}
                  </span>
                </td>
                <td className="px-4 py-3 font-semibold text-ink">
                  {ipo.price_min !== null && ipo.price_max !== null ? `₹${ipo.price_min} – ₹${ipo.price_max}` : "—"}
                </td>
                <td className="px-4 py-3 text-muted font-semibold">{dateCell(ipo.open_date, ipo.close_date)}</td>
                <td className="px-4 py-3 font-semibold text-ink">{ipo.gmp !== null ? `₹${ipo.gmp}` : "—"}</td>
                <td className="px-4 py-3 font-semibold text-ink">{ipo.sub_total !== null ? `${ipo.sub_total.toFixed(2)}×` : "—"}</td>
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  <Link href={`/admin/ipos/${ipo.id}`} className="admin-btn !py-1.5 !text-xs mr-2">
                    Edit
                  </Link>
                  {!isEditor && (
                    <button className="admin-btn-danger !py-1.5 !text-xs" onClick={() => remove(ipo.id, ipo.name)}>
                      Delete
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {ipos.length === 0 && <p className="px-4 py-6 text-sm text-muted font-semibold">No IPOs yet — add the first one.</p>}
      </div>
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
