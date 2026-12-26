"use client";

import { useEffect, useState } from "react";
import { apiFetch, useRole } from "@/lib/admin-client";

interface Subscriber {
  id: number;
  email: string;
  status: number;
  created_at: string;
}

export default function SubscribersAdminPage() {
  const role = useRole();
  const [items, setItems] = useState<Subscriber[]>([]);
  const [error, setError] = useState("");

  function load() {
    apiFetch<Subscriber[]>("/api/admin/subscribers").then(setItems).catch((e) => setError(e.message));
  }
  useEffect(load, []);

  async function remove(id: number, email: string) {
    if (!window.confirm(`Delete subscriber "${email}"?`)) return;
    try {
      await apiFetch(`/api/admin/subscribers/${id}`, { method: "DELETE" });
      load();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  const active = items.filter((s) => s.status === 1).length;

  return (
    <div>
      <h1 className="font-black text-xl text-ink">Subscribers</h1>
      <p className="text-sm text-muted mt-1">Newsletter subscribers — {items.length} total, {active} active.</p>
      {error && <p className="text-sm font-bold text-loss mt-3">{error}</p>}

      <div className="bg-white border border-line rounded-xl mt-5 overflow-x-auto">
        <table className="w-full text-[13px] min-w-[640px]">
          <thead>
            <tr className="text-left text-[11px] uppercase tracking-wide text-muted border-b border-line">
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Subscribed on</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {items.map((s) => (
              <tr key={s.id} className="hover:bg-soft/60">
                <td className="px-4 py-3 font-extrabold text-ink">{s.email}</td>
                <td className="px-4 py-3 font-semibold">{s.status === 1 ? <span className="text-gain">Active</span> : <span className="text-muted">Unsubscribed</span>}</td>
                <td className="px-4 py-3 text-muted font-semibold whitespace-nowrap">{s.created_at.slice(0, 10)}</td>
                <td className="px-4 py-3 text-right whitespace-nowrap">
                  {role !== "editor" ? (
                    <button className="admin-btn-danger !py-1.5 !text-xs" onClick={() => remove(s.id, s.email)}>Delete</button>
                  ) : (
                    <span className="text-muted text-xs">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {items.length === 0 && <p className="px-4 py-6 text-sm text-muted font-semibold">No subscribers yet.</p>}
      </div>
    </div>
  );
}
