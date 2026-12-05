"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/admin-client";

interface Row {
  id: number;
  name: string;
  status: string;
  perf_issue_price: number | null;
  perf_listing_price: number | null;
  perf_listing_gain_pct: number | null;
  perf_current_price: number | null;
  perf_gain_from_issue_pct: number | null;
}

interface Draft {
  issue_price: string;
  listing_price: string;
  listing_gain_pct: string;
  current_price: string;
  gain_from_issue_pct: string;
}

const toDraft = (r: Row): Draft => ({
  issue_price: r.perf_issue_price?.toString() ?? "",
  listing_price: r.perf_listing_price?.toString() ?? "",
  listing_gain_pct: r.perf_listing_gain_pct?.toString() ?? "",
  current_price: r.perf_current_price?.toString() ?? "",
  gain_from_issue_pct: r.perf_gain_from_issue_pct?.toString() ?? "",
});

export default function PerformanceAdminPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [drafts, setDrafts] = useState<Record<number, Draft>>({});
  const [msg, setMsg] = useState<Record<number, string>>({});
  const [busy, setBusy] = useState<Record<number, boolean>>({});
  const [error, setError] = useState("");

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

  async function save(id: number) {
    setBusy((b) => ({ ...b, [id]: true }));
    setMsg((m) => ({ ...m, [id]: "" }));
    const d = drafts[id];
    try {
      await apiFetch(`/api/admin/performance/${id}`, {
        method: "PUT",
        body: JSON.stringify({
          issue_price: Number(d.issue_price) || 0,
          listing_price: Number(d.listing_price) || 0,
          listing_gain_pct: Number(d.listing_gain_pct) || 0,
          current_price: Number(d.current_price) || 0,
          gain_from_issue_pct: Number(d.gain_from_issue_pct) || 0,
        }),
      });
      setMsg((m) => ({ ...m, [id]: "Saved ✔" }));
    } catch (err) {
      setMsg((m) => ({ ...m, [id]: (err as Error).message }));
    } finally {
      setBusy((b) => ({ ...b, [id]: false }));
    }
  }

  return (
    <div>
      <h1 className="font-black text-xl text-ink">Listed IPO Performance</h1>
      <p className="text-sm text-muted mt-1">Issue price se listing aur current price tak — performance data.</p>
      {error && <p className="text-sm font-bold text-loss mt-3">{error}</p>}

      <div className="bg-white border border-line rounded-xl mt-5 overflow-x-auto">
        <table className="w-full text-[13px] min-w-[900px]">
          <thead>
            <tr className="text-left text-[11px] uppercase tracking-wide text-muted border-b border-line">
              <th className="px-4 py-3">IPO</th>
              <th className="px-4 py-3">Issue ₹</th>
              <th className="px-4 py-3">Listing ₹</th>
              <th className="px-4 py-3">Listing gain %</th>
              <th className="px-4 py-3">Current ₹</th>
              <th className="px-4 py-3">Gain from issue %</th>
              <th className="px-4 py-3">Save</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => {
              const d = drafts[r.id];
              if (!d) return null;
              return (
                <tr key={r.id} className="hover:bg-soft/60">
                  <td className="px-4 py-2 font-extrabold text-ink whitespace-nowrap">
                    {r.name}
                    {r.status !== "listed" && <span className="ml-2 text-[10px] font-bold text-muted uppercase">({r.status})</span>}
                  </td>
                  <td className="px-2 py-2"><input className="admin-input !w-24" type="number" value={d.issue_price} onChange={(e) => setField(r.id, "issue_price", e.target.value)} /></td>
                  <td className="px-2 py-2"><input className="admin-input !w-24" type="number" value={d.listing_price} onChange={(e) => setField(r.id, "listing_price", e.target.value)} /></td>
                  <td className="px-2 py-2"><input className="admin-input !w-24" type="number" step="0.01" value={d.listing_gain_pct} onChange={(e) => setField(r.id, "listing_gain_pct", e.target.value)} /></td>
                  <td className="px-2 py-2"><input className="admin-input !w-24" type="number" value={d.current_price} onChange={(e) => setField(r.id, "current_price", e.target.value)} /></td>
                  <td className="px-2 py-2"><input className="admin-input !w-24" type="number" step="0.01" value={d.gain_from_issue_pct} onChange={(e) => setField(r.id, "gain_from_issue_pct", e.target.value)} /></td>
                  <td className="px-2 py-2">
                    <button className="admin-btn !py-1.5 !text-xs" disabled={busy[r.id]} onClick={() => save(r.id)}>Save</button>
                    {msg[r.id] && <span className="ml-2 text-[11px] font-bold text-gain">{msg[r.id]}</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {rows.length === 0 && <p className="px-4 py-6 text-sm text-muted font-semibold">No IPOs found.</p>}
      </div>
    </div>
  );
}
