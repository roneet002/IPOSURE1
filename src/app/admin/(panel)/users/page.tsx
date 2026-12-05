"use client";

import { useEffect, useState } from "react";
import { apiFetch, useRole } from "@/lib/admin-client";

interface User {
  id: number;
  name: string;
  email: string;
  role: "superadmin" | "admin" | "editor";
  status: number;
  created_at: string;
}

const EMPTY = { name: "", email: "", password: "", role: "editor" };

export default function UsersAdminPage() {
  const role = useRole();
  const [users, setUsers] = useState<User[]>([]);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState<number | null>(null);
  const [editForm, setEditForm] = useState({ name: "", role: "editor", status: 1, password: "" });
  const [msg, setMsg] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [meId, setMeId] = useState<number | null>(null);

  function load() {
    apiFetch<User[]>("/api/admin/users").then(setUsers).catch((e) => setError(e.message));
  }
  useEffect(() => {
    load();
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setMeId(d?.user?.id ?? null))
      .catch(() => {});
  }, []);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg("");
    try {
      await apiFetch("/api/admin/users", { method: "POST", body: JSON.stringify(form) });
      setMsg("User created ✔");
      setForm(EMPTY);
      load();
    } catch (err) {
      setMsg((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  function startEdit(u: User) {
    setEditing(u.id);
    setEditForm({ name: u.name, role: u.role, status: u.status, password: "" });
  }

  async function saveEdit() {
    if (editing === null) return;
    setSaving(true);
    setMsg("");
    try {
      await apiFetch(`/api/admin/users/${editing}`, { method: "PUT", body: JSON.stringify(editForm) });
      setMsg("User updated ✔");
      setEditing(null);
      load();
    } catch (err) {
      setMsg((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function remove(id: number, email: string) {
    if (id === meId) {
      setMsg("You cannot delete your own account.");
      return;
    }
    if (!window.confirm(`Delete user "${email}"?`)) return;
    try {
      await apiFetch(`/api/admin/users/${id}`, { method: "DELETE" });
      load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  if (role !== null && role !== "superadmin") {
    return (
      <div>
        <h1 className="font-black text-xl text-ink">Users</h1>
        <p className="text-sm font-bold text-loss mt-3">Only superadmin can manage users.</p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="font-black text-xl text-ink">Users</h1>
      <p className="text-sm text-muted mt-1">Superadmin only — roles: superadmin (sab rights), admin (sab rights except users), editor (sirf section data).</p>
      {error && <p className="text-sm font-bold text-loss mt-3">{error}</p>}

      <form onSubmit={create} className="bg-white border border-line rounded-xl p-5 mt-4 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <Field label="Name *"><input className="admin-input" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required /></Field>
        <Field label="Email *"><input className="admin-input" type="email" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} required /></Field>
        <Field label="Password * (min 8)"><input className="admin-input" type="password" value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} minLength={8} required /></Field>
        <Field label="Role">
          <select className="admin-input" value={form.role} onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}>
            <option value="editor">Editor</option>
            <option value="admin">Admin</option>
            <option value="superadmin">Superadmin</option>
          </select>
        </Field>
        <div className="lg:col-span-4">
          <button type="submit" disabled={saving} className="admin-btn">{saving ? "Creating..." : "+ Create user"}</button>
          {msg && <span className="ml-3 text-sm font-bold text-gain">{msg}</span>}
        </div>
      </form>

      <div className="bg-white border border-line rounded-xl mt-5 overflow-x-auto">
        <table className="w-full text-[13px] min-w-[720px]">
          <thead>
            <tr className="text-left text-[11px] uppercase tracking-wide text-muted border-b border-line">
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-soft/60">
                <td className="px-4 py-3 font-extrabold text-ink">
                  {u.name}
                  {u.id === meId && <span className="ml-2 text-[10px] font-bold text-muted">(you)</span>}
                </td>
                <td className="px-4 py-3 text-muted font-semibold">{u.email}</td>
                <td className="px-4 py-3">
                  {editing === u.id ? (
                    <select className="admin-input !w-36" value={editForm.role} onChange={(e) => setEditForm((f) => ({ ...f, role: e.target.value }))}>
                      <option value="editor">Editor</option>
                      <option value="admin">Admin</option>
                      <option value="superadmin">Superadmin</option>
                    </select>
                  ) : (
                    <span className={`tag-badge ${u.role === "superadmin" ? "bg-brand text-white" : u.role === "admin" ? "bg-navy text-white" : "bg-[#E8F5E9] text-[#1B5E20]"}`}>
                      {u.role.toUpperCase()}
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 font-semibold">
                  {editing === u.id ? (
                    <select className="admin-input !w-28" value={editForm.status} onChange={(e) => setEditForm((f) => ({ ...f, status: Number(e.target.value) }))}>
                      <option value={1}>Active</option>
                      <option value={0}>Disabled</option>
                    </select>
                  ) : u.status === 1 ? (
                    <span className="text-gain">Active</span>
                  ) : (
                    <span className="text-loss">Disabled</span>
                  )}
                </td>
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  {editing === u.id ? (
                    <>
                      <input
                        className="admin-input !w-32 mr-2 inline-block"
                        type="password"
                        placeholder="New password"
                        value={editForm.password}
                        onChange={(e) => setEditForm((f) => ({ ...f, password: e.target.value }))}
                      />
                      <button className="admin-btn !py-1.5 !text-xs mr-2" onClick={saveEdit} disabled={saving}>Save</button>
                      <button className="admin-btn-ghost !py-1.5 !text-xs" onClick={() => setEditing(null)}>Cancel</button>
                    </>
                  ) : (
                    <>
                      <button className="admin-btn !py-1.5 !text-xs mr-2" onClick={() => startEdit(u)}>Edit</button>
                      <button className="admin-btn-danger !py-1.5 !text-xs" onClick={() => remove(u.id, u.email)}>Delete</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="admin-label">{label}</label>
      {children}
    </div>
  );
}
