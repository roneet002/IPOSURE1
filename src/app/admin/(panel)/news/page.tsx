"use client";

import { useEffect, useState } from "react";
import { apiFetch, useRole } from "@/lib/admin-client";
import RichTextEditor from "@/components/admin/RichTextEditor";
import SheetImport from "@/components/admin/SheetImport";

interface News {
  id: number;
  category: "ipo" | "finance" | "market";
  title: string;
  slug: string;
  excerpt: string | null;
  content: string | null;
  image_url: string | null;
  published_at: string;
  status: number;
}

const EMPTY = {
  category: "ipo", title: "", slug: "", excerpt: "", content: "", image_url: "",
  published_at: new Date().toISOString().slice(0, 16), status: 1,
};

export default function NewsAdminPage() {
  const role = useRole();
  const [items, setItems] = useState<News[]>([]);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState<number | null>(null);
  const [msg, setMsg] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function load() {
    apiFetch<News[]>("/api/admin/news").then(setItems).catch((e) => setError(e.message));
  }
  useEffect(load, []);

  const set = (k: string, v: string | number) => setForm((f) => ({ ...f, [k]: v }));

  function startEdit(n: News) {
    setEditing(n.id);
    setForm({
      category: n.category, title: n.title, slug: n.slug, excerpt: n.excerpt ?? "",
      content: n.content ?? "", image_url: n.image_url ?? "",
      published_at: n.published_at.slice(0, 16), status: n.status,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg("");
    try {
      if (editing === null) {
        await apiFetch("/api/admin/news", { method: "POST", body: JSON.stringify(form) });
      } else {
        await apiFetch(`/api/admin/news/${editing}`, { method: "PUT", body: JSON.stringify(form) });
      }
      setMsg("Saved ✔");
      setForm(EMPTY);
      setEditing(null);
      load();
    } catch (err) {
      setMsg((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function remove(id: number, title: string) {
    if (!window.confirm(`Delete "${title}"?`)) return;
    try {
      await apiFetch(`/api/admin/news/${id}`, { method: "DELETE" });
      load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <div>
      <h1 className="font-black text-xl text-ink">News</h1>
      <p className="text-sm text-muted mt-1">IPO / finance / market news — add, edit, delete.</p>
      {error && <p className="text-sm font-bold text-loss mt-3">{error}</p>}
      <SheetImport resource="news" label="News" />

      <form onSubmit={save} className="bg-white border border-line rounded-xl p-5 mt-4 grid sm:grid-cols-2 gap-3">
        <p className="font-black text-sm text-ink sm:col-span-2">{editing === null ? "Add news" : `Editing #${editing}`}</p>
        <Field label="Category">
          <select className="admin-input" value={form.category} onChange={(e) => set("category", e.target.value)}>
            <option value="ipo">IPO News</option>
            <option value="finance">Finance News</option>
            <option value="market">Market News</option>
          </select>
        </Field>
        <Field label="Title *"><input className="admin-input" value={form.title} onChange={(e) => set("title", e.target.value)} required /></Field>
        <Field label="Slug (auto if empty)"><input className="admin-input" value={form.slug} onChange={(e) => set("slug", e.target.value)} /></Field>
        <Field label="Published at"><input className="admin-input" type="datetime-local" value={form.published_at} onChange={(e) => set("published_at", e.target.value)} /></Field>
        <Field label="Excerpt" full><textarea className="admin-input" rows={2} value={form.excerpt} onChange={(e) => set("excerpt", e.target.value)} /></Field>
        <Field label="Content" full><RichTextEditor value={form.content} onChange={(html) => set("content", html)} placeholder="Write the story…" minHeight={180} /></Field>
        <Field label="Image URL"><input className="admin-input" value={form.image_url} onChange={(e) => set("image_url", e.target.value)} /></Field>
        <Field label="Status">
          <select className="admin-input" value={form.status} onChange={(e) => set("status", Number(e.target.value))}>
            <option value={1}>Published</option>
            <option value={0}>Draft</option>
          </select>
        </Field>
        <div className="sm:col-span-2 flex gap-2">
          <button type="submit" disabled={saving} className="admin-btn">{saving ? "Saving..." : editing === null ? "Add news" : "Update news"}</button>
          {editing !== null && (
            <button type="button" className="admin-btn-ghost" onClick={() => { setEditing(null); setForm(EMPTY); }}>Cancel edit</button>
          )}
        </div>
        {msg && <p className="text-sm font-bold text-gain sm:col-span-2">{msg}</p>}
      </form>

      <div className="bg-white border border-line rounded-xl mt-5 overflow-x-auto">
        <table className="w-full text-[13px] min-w-[720px]">
          <thead>
            <tr className="text-left text-[11px] uppercase tracking-wide text-muted border-b border-line">
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Published</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {items.map((n) => (
              <tr key={n.id} className="hover:bg-soft/60">
                <td className="px-4 py-3 font-extrabold text-ink max-w-xs">{n.title}</td>
                <td className="px-4 py-3"><span className="tag-badge bg-[#FFEBEE] text-brand">{n.category.toUpperCase()}</span></td>
                <td className="px-4 py-3 text-muted font-semibold whitespace-nowrap">{n.published_at.slice(0, 10)}</td>
                <td className="px-4 py-3 font-semibold">{n.status === 1 ? <span className="text-gain">Live</span> : <span className="text-muted">Draft</span>}</td>
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  <button className="admin-btn !py-1.5 !text-xs mr-2" onClick={() => startEdit(n)}>Edit</button>
                  {role !== "editor" && (
                    <button className="admin-btn-danger !py-1.5 !text-xs" onClick={() => remove(n.id, n.title)}>Delete</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {items.length === 0 && <p className="px-4 py-6 text-sm text-muted font-semibold">No news yet.</p>}
      </div>
    </div>
  );
}

function Field({ label, children, full }: { label: string; children: React.ReactNode; full?: boolean }) {
  return (
    <div className={full ? "sm:col-span-2" : ""}>
      <label className="admin-label">{label}</label>
      {children}
    </div>
  );
}
