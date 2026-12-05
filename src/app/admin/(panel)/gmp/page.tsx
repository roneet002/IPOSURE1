"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/admin-client";

interface Row {
  id: number;
  name: string;
  gmp: number | null;
  est_listing_gain_pct: number | null;
  trend: "up" | "down" | "stable" | null;
  sub_qib: number | null;
  sub_nii: number | null;
  sub_rii: number | null;
  sub_total: number | null;
}

interface Draft {
  gmp: string;
  est_listing_gain_pct: string;
  trend: string;
  sub_qib: string;
  sub_nii: string;
  sub_rii: string;
  sub_total: string;
}

const toDraft = (r: Row): Draft => ({
  gmp: r.gmp?.toString() ?? "",
  est_listing_gain_pct: r.est_listing_gain_pct?.toString() ?? "",
  trend: r.trend ?? "stable",
  sub_qib: r.sub_qib?.toString() ?? "",
  sub_nii: r.sub_nii?.toString() ?? "",
  sub_rii: r.sub_rii?.toString() ?? "",
  sub_total: r.sub_total?.toString() ?? "",
});

export default function GmpAdminPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [drafts, setDrafts] = useState<Record<number, Draft>>({});
  const [msg, setMsg] = useState<Record<number, string>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<Record<number, boolean>>({});

  useEffect(() => {
    apiFetch<Row[]>("/api/admin/ipos")
      .then((list) => {
        setRows(list);
        const d: Record<number, Draft> = {};
        for (const r of list) d[r.id] = toDraft(r);
        setDrafts(d);
      })
      .catch((e) => setError(e.message));
  }, []);

  function setField(id: number, key: keyof Draft, value: string) {
    setDrafts((d) => ({ ...d, [id]: { ...d[id], [key]: value } }));
  }

  async function saveGmp(id: number) {
    setBusy((b) => ({ ...b, [id]: true }));
    setMsg((m) => ({ ...m, [id]: "" }));
    const d = drafts[id];
    try {
      await apiFetch(`/api/admin/gmp/${id}`, {
        method: "PUT",
        body: JSON.stringify({
          gmp: Number(d.gmp) || 0,
          est_listing_gain_pct: Number(d.est_listing_gain_pct) || 0,
          trend: d.trend,
        }),
      });
      setMsg((m) => ({ ...m, [id]: "GMP saved ✔" }));
    } catch (err) {
      setMsg((m) => ({ ...m, [id]: (err as Error).message }));
    } finally {
      setBusy((b) => ({ ...b, [id]: false }));
    }
  }

  async function saveSub(id: number) {
    setBusy((b) => ({ ...b, [id]: true }));
    setMsg((m) => ({ ...m, [id]: "" }));
    const d = drafts[id];
    try {
      await apiFetch(`/api/admin/subscriptions/${id}`, {
        method: "PUT",
        body: JSON.stringify({
          qib: Number(d.sub_qib) || 0,
          nii: Number(d.sub_nii) || 0,
          rii: Number(d.sub_rii) || 0,
          total: Number(d.sub_total) || 0,
        }),
      });
      setMsg((m) => ({ ...m, [id]: "Subscription saved ✔" }));
    } catch (err) {
      setMsg((m) => ({ ...m, [id]: (err as Error).message }));
    } finally {
      setBusy((b) => ({ ...b, [id]: false }));
    }
  }

  return (
    <div>
      <h1 className="font-black text-xl text-ink">GMP + Subscription</h1>
      <p className="text-sm text-muted mt-1">Har IPO ki GMP aur subscription figures yahan update karo.</p>
      {error && <p className="text-sm font-bold text-loss mt-3">{error}</p>}

      <div className="bg-white border border-line rounded-xl mt-5 overflow-x-auto">
        <table className="w-full text-[13px] min-w-[860px]">
          <thead>
            <tr className="text-left text-[11px] uppercase tracking-wide text-muted border-b border-line">
              <th className="px-4 py-3">IPO</th>
              <th className="px-4 py-3">GMP (₹)</th>
              <th className="px-4 py-3">Est. listing gain (%)</th>
              <th className="px-4 py-3">Trend</th>
              <th className="px-4 py-3">Save GMP</th>
              <th className="px-4 py-3">QIB ×</th>
              <th className="px-4 py-3">NII ×</th>
              <th className="px-4 py-3">RII ×</th>
              <th className="px-4 py-3">Total ×</th>
              <th className="px-4 py-3">Save Sub</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => {
              const d = drafts[r.id];
              if (!d) return null;
              return (
                <tr key={r.id} className="hover:bg-soft/60 align-middle">
                  <td className="px-4 py-2 font-extrabold text-ink whitespace-nowrap">{r.name}</td>
                  <td className="px-2 py-2"><input className="admin-input !w-20" type="number" value={d.gmp} onChange={(e) => setField(r.id, "gmp", e.target.value)} /></td>
                  <td className="px-2 py-2"><input className="admin-input !w-24" type="number" step="0.01" value={d.est_listing_gain_pct} onChange={(e) => setField(r.id, "est_listing_gain_pct", e.target.value)} /></td>
                  <td className="px-2 py-2">
                    <select className="admin-input !w-24" value={d.trend} onChange={(e) => setField(r.id, "trend", e.target.value)}>
                      <option value="up">▲ Up</option>
                      <option value="down">▼ Down</option>
                      <option value="stable">— Stable</option>
                    </select>
                  </td>
                  <td className="px-2 py-2">
                    <button className="admin-btn !py-1.5 !text-xs" disabled={busy[r.id]} onClick={() => saveGmp(r.id)}>Save</button>
                  </td>
                  <td className="px-2 py-2"><input className="admin-input !w-20" type="number" step="0.01" value={d.sub_qib} onChange={(e) => setField(r.id, "sub_qib", e.target.value)} /></td>
                  <td className="px-2 py-2"><input className="admin-input !w-20" type="number" step="0.01" value={d.sub_nii} onChange={(e) => setField(r.id, "sub_nii", e.target.value)} /></td>
                  <td className="px-2 py-2"><input className="admin-input !w-20" type="number" step="0.01" value={d.sub_rii} onChange={(e) => setField(r.id, "sub_rii", e.target.value)} /></td>
                  <td className="px-2 py-2"><input className="admin-input !w-20" type="number" step="0.01" value={d.sub_total} onChange={(e) => setField(r.id, "sub_total", e.target.value)} /></td>
                  <td className="px-2 py-2">
                    <button className="admin-btn-ghost !py-1.5 !text-xs" disabled={busy[r.id]} onClick={() => saveSub(r.id)}>Save</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {rows.length === 0 && <p className="px-4 py-6 text-sm text-muted font-semibold">No IPOs found.</p>}
      </div>
      {Object.values(msg).filter(Boolean).length > 0 && (
        <p className="text-sm font-bold text-gain mt-3">{Object.values(msg).filter(Boolean).join(" • ")}</p>
      )}
    </div>
  );
}
