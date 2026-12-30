"use client";

import { useEffect, useState } from "react";
import { apiFetch, useRole } from "@/lib/admin-client";
import RichTextEditor from "@/components/admin/RichTextEditor";
import SheetImport from "@/components/admin/SheetImport";

interface Term {
  id: number;
  term: string;
  slug: string;
  definition: string;
  grp: string | null;
  sort_order: number;
  status: number;
}

const EMPTY = { term: "", slug: "", definition: "", grp: "", sort_order: "0", status: 1 };

export default function GlossaryAdminPage() {
  const role = useRole();
  const [items, setItems] = useState<Term[]>([]);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState<number | null>(null);
  const [msg, setMsg] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function load() {
    apiFetch<Term[]>("/api/admin/glossary").then(setItems).catch((e) => setError(e.message));
  }
  useEffect(load, []);

  const set = (k: string, v: string | number) => setForm((f) => ({ ...f, [k]: v }));

  function startEdit(t: Term) {
    setEditing(t.id);
    setForm({ term: t.term, slug: t.slug, definition: t.definition, grp: t.grp ?? "", sort_order: String(t.sort_order), status: t.status });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg("");
    try {
      if (editing === null) {
        await apiFetch("/api/admin/glossary", { method: "POST", body: JSON.stringify(form) });
      } else {
        await apiFetch(`/api/admin/glossary/${editing}`, { method: "PUT", body: JSON.stringify(form) });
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

  async function remove(id: number, term: string) {
    if (!window.confirm(`Delete "${term}"?`)) return;
    try {
      await apiFetch(`/api/admin/glossary/${id}`, { method: "DELETE" });
      load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <div>
      <h1 className="font-black text-xl text-ink">Glossary</h1>
      <p className="text-sm text-muted mt-1">IPO terms ki aasaan definitions.</p>
      {error && <p className="text-sm font-bold text-loss mt-3">{error}</p>}
      <SheetImport resource="glossary" label="Glossary" />

      <form onSubmit={save} className="bg-white border border-line rounded-xl p-5 mt-4 grid sm:grid-cols-2 gap-3">
        <p className="font-black text-sm text-ink sm:col-span-2">{editing === null ? "Add term" : `Editing #${editing}`}</p>
        <Field label="Term *"><input className="admin-input" value={form.term} onChange={(e) => set("term", e.target.value)} required /></Field>
        <Field label="Slug (auto if empty)"><input className="admin-input" value={form.slug} onChange={(e) => set("slug", e.target.value)} /></Field>
        <Field label="Group (e.g. IPO Basics)"><input className="admin-input" value={form.grp} onChange={(e) => set("grp", e.target.value)} placeholder="IPO Basics" /></Field>
        <Field label="Definition *" full><RichTextEditor value={form.definition} onChange={(html) => set("definition", html)} placeholder="Write the definition…" minHeight={120} /></Field>
        <Field label="Sort order"><input className="admin-input" type="number" value={form.sort_order} onChange={(e) => set("sort_order", e.target.value)} /></Field>
        <Field label="Status">
          <select className="admin-input" value={form.status} onChange={(e) => set("status", Number(e.target.value))}>
            <option value={1}>Published</option>
            <option value={0}>Draft</option>
          </select>
        </Field>
        <div className="sm:col-span-2 flex gap-2">
          <button type="submit" disabled={saving} className="admin-btn">{saving ? "Saving..." : editing === null ? "Add term" : "Update term"}</button>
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
              <th className="px-4 py-3">Term</th>
              <th className="px-4 py-3">Group</th>
              <th className="px-4 py-3">Definition</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {items.map((t) => (
              <tr key={t.id} className="hover:bg-soft/60">
                <td className="px-4 py-3 font-extrabold text-brand whitespace-nowrap">{t.term}</td>
                <td className="px-4 py-3 text-muted whitespace-nowrap">{t.grp || "—"}</td>
                <td className="px-4 py-3 text-muted max-w-md">{t.definition}</td>
                <td className="px-4 py-3 font-semibold">{t.status === 1 ? <span className="text-gain">Live</span> : <span className="text-muted">Draft</span>}</td>
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  <button className="admin-btn !py-1.5 !text-xs mr-2" onClick={() => startEdit(t)}>Edit</button>
                  {role !== "editor" && (
                    <button className="admin-btn-danger !py-1.5 !text-xs" onClick={() => remove(t.id, t.term)}>Delete</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {items.length === 0 && <p className="px-4 py-6 text-sm text-muted font-semibold">No terms yet.</p>}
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
