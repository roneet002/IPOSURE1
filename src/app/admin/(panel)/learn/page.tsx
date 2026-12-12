"use client";

import { useEffect, useState } from "react";
import { apiFetch, useRole } from "@/lib/admin-client";
import RichTextEditor from "@/components/admin/RichTextEditor";

interface Article {
  id: number;
  type: "basics" | "gmp-guide";
  title: string;
  slug: string;
  content: string | null;
  sort_order: number;
  status: number;
}

const EMPTY = { type: "basics", title: "", slug: "", content: "", sort_order: "0", status: 1 };

export default function LearnAdminPage() {
  const role = useRole();
  const [items, setItems] = useState<Article[]>([]);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState<number | null>(null);
  const [msg, setMsg] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function load() {
    apiFetch<Article[]>("/api/admin/learn").then(setItems).catch((e) => setError(e.message));
  }
  useEffect(load, []);

  const set = (k: string, v: string | number) => setForm((f) => ({ ...f, [k]: v }));

  function startEdit(a: Article) {
    setEditing(a.id);
    setForm({ type: a.type, title: a.title, slug: a.slug, content: a.content ?? "", sort_order: String(a.sort_order), status: a.status });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg("");
    try {
      if (editing === null) {
        await apiFetch("/api/admin/learn", { method: "POST", body: JSON.stringify(form) });
      } else {
        await apiFetch(`/api/admin/learn/${editing}`, { method: "PUT", body: JSON.stringify(form) });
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
      await apiFetch(`/api/admin/learn/${id}`, { method: "DELETE" });
      load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <div>
      <h1 className="font-black text-xl text-ink">Learn Articles</h1>
      <p className="text-sm text-muted mt-1">IPO Basics aur GMP Guide ke articles.</p>
      {error && <p className="text-sm font-bold text-loss mt-3">{error}</p>}

      <form onSubmit={save} className="bg-white border border-line rounded-xl p-5 mt-4 grid sm:grid-cols-2 gap-3">
        <p className="font-black text-sm text-ink sm:col-span-2">{editing === null ? "Add article" : `Editing #${editing}`}</p>
        <Field label="Type">
          <select className="admin-input" value={form.type} onChange={(e) => set("type", e.target.value)}>
            <option value="basics">IPO Basics</option>
            <option value="gmp-guide">GMP Guide</option>
          </select>
        </Field>
        <Field label="Title *"><input className="admin-input" value={form.title} onChange={(e) => set("title", e.target.value)} required /></Field>
        <Field label="Slug (auto if empty)"><input className="admin-input" value={form.slug} onChange={(e) => set("slug", e.target.value)} /></Field>
        <Field label="Sort order"><input className="admin-input" type="number" value={form.sort_order} onChange={(e) => set("sort_order", e.target.value)} /></Field>
        <Field label="Content" full>
          <RichTextEditor value={form.content} onChange={(html) => set("content", html)} placeholder="Write the article…" minHeight={240} />
        </Field>
        <Field label="Status">
          <select className="admin-input" value={form.status} onChange={(e) => set("status", Number(e.target.value))}>
            <option value={1}>Published</option>
            <option value={0}>Draft</option>
          </select>
        </Field>
        <div className="sm:col-span-2 flex gap-2">
          <button type="submit" disabled={saving} className="admin-btn">{saving ? "Saving..." : editing === null ? "Add article" : "Update article"}</button>
          {editing !== null && (
            <button type="button" className="admin-btn-ghost" onClick={() => { setEditing(null); setForm(EMPTY); }}>Cancel edit</button>
          )}
        </div>
        {msg && <p className="text-sm font-bold text-gain sm:col-span-2">{msg}</p>}
      </form>

      <div className="bg-white border border-line rounded-xl mt-5 overflow-x-auto">
        <table className="w-full text-[13px] min-w-[640px]">
          <thead>
            <tr className="text-left text-[11px] uppercase tracking-wide text-muted border-b border-line">
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {items.map((a) => (
              <tr key={a.id} className="hover:bg-soft/60">
                <td className="px-4 py-3 font-extrabold text-ink max-w-md">{a.title}</td>
                <td className="px-4 py-3"><span className={`tag-badge ${a.type === "basics" ? "bg-[#E3F2FD] text-[#0D47A1]" : "bg-[#FFF3E0] text-[#E65100]"}`}>{a.type === "basics" ? "BASICS" : "GMP GUIDE"}</span></td>
                <td className="px-4 py-3 font-semibold">{a.status === 1 ? <span className="text-gain">Live</span> : <span className="text-muted">Draft</span>}</td>
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  <button className="admin-btn !py-1.5 !text-xs mr-2" onClick={() => startEdit(a)}>Edit</button>
                  {role !== "editor" && (
                    <button className="admin-btn-danger !py-1.5 !text-xs" onClick={() => remove(a.id, a.title)}>Delete</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {items.length === 0 && <p className="px-4 py-6 text-sm text-muted font-semibold">No articles yet.</p>}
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
