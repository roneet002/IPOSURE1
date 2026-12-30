"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { apiFetch } from "@/lib/admin-client";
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
}

type Form = Record<string, string | boolean>;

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

export default function IpoEditPage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const [form, setForm] = useState<Form | null>(null);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiFetch<AdminIpo[]>("/api/admin/ipos")
      .then((list) => {
        const ipo = list.find((i) => i.id === id);
        if (ipo) setForm(toForm(ipo));
        else setError("IPO not found");
      })
      .catch((e) => setError(e.message));
  }, [id]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    setMsg("");
    try {
      await apiFetch(`/api/admin/ipos/${id}`, { method: "PUT", body: JSON.stringify(form) });
      setMsg("Saved ✔ (calendar events synced)");
    } catch (err) {
      setMsg((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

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
