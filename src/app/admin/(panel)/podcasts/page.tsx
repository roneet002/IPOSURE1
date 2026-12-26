"use client";

import { useEffect, useState } from "react";
import { apiFetch, useRole } from "@/lib/admin-client";
import RichTextEditor from "@/components/admin/RichTextEditor";
import SheetImport from "@/components/admin/SheetImport";

interface Podcast {
  id: number;
  episode_no: number;
  title: string;
  description: string | null;
  duration_min: number | null;
  published_on: string;
  category: string | null;
  host: string | null;
  audio_url: string | null;
  instagram_url: string | null;
  youtube_url: string | null;
  featured: number;
  status: number;
}

const EMPTY = {
  episode_no: "", title: "", description: "", duration_min: "", published_on: new Date().toISOString().slice(0, 10),
  category: "", host: "", audio_url: "", instagram_url: "", youtube_url: "", featured: false, status: 1,
};

export default function PodcastsAdminPage() {
  const role = useRole();
  const [items, setItems] = useState<Podcast[]>([]);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState<number | null>(null);
  const [msg, setMsg] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function load() {
    apiFetch<Podcast[]>("/api/admin/podcasts").then(setItems).catch((e) => setError(e.message));
  }
  useEffect(load, []);

  const set = (k: string, v: string | boolean | number) => setForm((f) => ({ ...f, [k]: v }));

  function startEdit(p: Podcast) {
    setEditing(p.id);
    setForm({
      episode_no: String(p.episode_no), title: p.title, description: p.description ?? "",
      duration_min: p.duration_min?.toString() ?? "", published_on: p.published_on.slice(0, 10),
      category: p.category ?? "", host: p.host ?? "", audio_url: p.audio_url ?? "",
      instagram_url: p.instagram_url ?? "", youtube_url: p.youtube_url ?? "",
      featured: Boolean(p.featured), status: p.status,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg("");
    try {
      if (editing === null) {
        await apiFetch("/api/admin/podcasts", { method: "POST", body: JSON.stringify(form) });
      } else {
        await apiFetch(`/api/admin/podcasts/${editing}`, { method: "PUT", body: JSON.stringify(form) });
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
      await apiFetch(`/api/admin/podcasts/${id}`, { method: "DELETE" });
      load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <div>
      <h1 className="font-black text-xl text-ink">Podcasts</h1>
      <p className="text-sm text-muted mt-1">Episodes manage karo — featured, links aur status.</p>
      {error && <p className="text-sm font-bold text-loss mt-3">{error}</p>}
      <SheetImport resource="podcasts" label="Podcasts" />

      <form onSubmit={save} className="bg-white border border-line rounded-xl p-5 mt-4 grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <p className="font-black text-sm text-ink sm:col-span-2 lg:col-span-3">{editing === null ? "Add episode" : `Editing #${editing}`}</p>
        <Field label="Episode no"><input className="admin-input" type="number" value={form.episode_no} onChange={(e) => set("episode_no", e.target.value)} /></Field>
        <Field label="Title *"><input className="admin-input" value={form.title} onChange={(e) => set("title", e.target.value)} required /></Field>
        <Field label="Duration (min)"><input className="admin-input" type="number" value={form.duration_min} onChange={(e) => set("duration_min", e.target.value)} /></Field>
        <Field label="Published on"><input className="admin-input" type="date" value={form.published_on} onChange={(e) => set("published_on", e.target.value)} /></Field>
        <Field label="Category"><input className="admin-input" value={form.category} onChange={(e) => set("category", e.target.value)} /></Field>
        <Field label="Host"><input className="admin-input" value={form.host} onChange={(e) => set("host", e.target.value)} /></Field>
        <Field label="Description" full2><RichTextEditor value={form.description} onChange={(html) => set("description", html)} placeholder="Describe the episode…" minHeight={120} /></Field>
        <Field label="Audio URL"><input className="admin-input" value={form.audio_url} onChange={(e) => set("audio_url", e.target.value)} placeholder="https://..." /></Field>
        <Field label="Instagram URL"><input className="admin-input" value={form.instagram_url} onChange={(e) => set("instagram_url", e.target.value)} placeholder="https://..." /></Field>
        <Field label="YouTube URL"><input className="admin-input" value={form.youtube_url} onChange={(e) => set("youtube_url", e.target.value)} placeholder="https://..." /></Field>
        <label className="flex items-center gap-2 text-sm font-bold text-ink">
          <input type="checkbox" checked={form.featured} onChange={(e) => set("featured", e.target.checked)} /> Featured
        </label>
        <Field label="Status">
          <select className="admin-input" value={form.status} onChange={(e) => set("status", Number(e.target.value))}>
            <option value={1}>Published</option>
            <option value={0}>Draft</option>
          </select>
        </Field>
        <div className="sm:col-span-2 lg:col-span-3 flex gap-2">
          <button type="submit" disabled={saving} className="admin-btn">{saving ? "Saving..." : editing === null ? "Add episode" : "Update episode"}</button>
          {editing !== null && (
            <button type="button" className="admin-btn-ghost" onClick={() => { setEditing(null); setForm(EMPTY); }}>Cancel edit</button>
          )}
        </div>
        {msg && <p className="text-sm font-bold text-gain sm:col-span-2 lg:col-span-3">{msg}</p>}
      </form>

      <div className="bg-white border border-line rounded-xl mt-5 overflow-x-auto">
        <table className="w-full text-[13px] min-w-[720px]">
          <thead>
            <tr className="text-left text-[11px] uppercase tracking-wide text-muted border-b border-line">
              <th className="px-4 py-3">Ep</th>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Featured</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {items.map((p) => (
              <tr key={p.id} className="hover:bg-soft/60">
                <td className="px-4 py-3 font-black text-ink">{p.episode_no}</td>
                <td className="px-4 py-3 font-extrabold text-ink max-w-xs">{p.title}</td>
                <td className="px-4 py-3 text-muted font-semibold whitespace-nowrap">{p.published_on.slice(0, 10)}</td>
                <td className="px-4 py-3">{p.featured ? <span className="tag-badge bg-[#FFF3E0] text-[#E65100]">FEATURED</span> : "—"}</td>
                <td className="px-4 py-3 font-semibold">{p.status === 1 ? <span className="text-gain">Live</span> : <span className="text-muted">Draft</span>}</td>
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  <button className="admin-btn !py-1.5 !text-xs mr-2" onClick={() => startEdit(p)}>Edit</button>
                  {role !== "editor" && (
                    <button className="admin-btn-danger !py-1.5 !text-xs" onClick={() => remove(p.id, p.title)}>Delete</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {items.length === 0 && <p className="px-4 py-6 text-sm text-muted font-semibold">No episodes yet.</p>}
      </div>
    </div>
  );
}

function Field({ label, children, full, full2 }: { label: string; children: React.ReactNode; full?: boolean; full2?: boolean }) {
  return (
    <div className={full2 ? "sm:col-span-2 lg:col-span-3" : full ? "sm:col-span-2" : ""}>
      <label className="admin-label">{label}</label>
      {children}
    </div>
  );
}
