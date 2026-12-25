"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/admin-client";

interface Row {
  id: number;
  name: string;
  sub_qib: number | null;
  sub_nii: number | null;
  sub_rii: number | null;
  sub_total: number | null;
}

interface Draft {
  sub_qib: string;
  sub_nii: string;
  sub_rii: string;
  sub_total: string;
}

const toDraft = (r: Row): Draft => ({
  sub_qib: r.sub_qib?.toString() ?? "",
  sub_nii: r.sub_nii?.toString() ?? "",
  sub_rii: r.sub_rii?.toString() ?? "",
  sub_total: r.sub_total?.toString() ?? "",
});

export default function SubscriptionsAdminPage() {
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
      <h1 className="font-black text-xl text-ink">Subscription</h1>
      <p className="text-sm text-muted mt-1">Har IPO ki subscription figures (QIB / NII / RII / Total) yahan update karo.</p>
      {error && <p className="text-sm font-bold text-loss mt-3">{error}</p>}

      <div className="bg-white border border-line rounded-xl mt-5 overflow-x-auto">
        <table className="w-full text-[13px] min-w-[640px]">
          <thead>
            <tr className="text-left text-[11px] uppercase tracking-wide text-muted border-b border-line">
              <th className="px-4 py-3">IPO</th>
              <th className="px-4 py-3">QIB ×</th>
              <th className="px-4 py-3">NII ×</th>
              <th className="px-4 py-3">RII ×</th>
              <th className="px-4 py-3">Total ×</th>
              <th className="px-4 py-3">Save</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => (
              <tr key={r.id} className="hover:bg-soft/60">
                <td className="px-4 py-3 font-extrabold text-ink">{r.name}</td>
                {(["sub_qib", "sub_nii", "sub_rii", "sub_total"] as (keyof Draft)[]).map((k) => (
                  <td key={k} className="px-4 py-3">
                    <input
                      className="admin-input !py-1.5 w-24"
                      type="number"
                      step="0.01"
                      value={drafts[r.id]?.[k] ?? ""}
                      onChange={(e) => setField(r.id, k, e.target.value)}
                    />
                  </td>
                ))}
                <td className="px-4 py-3">
                  <button className="admin-btn !py-1.5 !text-xs" disabled={busy[r.id]} onClick={() => saveSub(r.id)}>
                    {busy[r.id] ? "Saving..." : "Save"}
                  </button>
                  {msg[r.id] && <p className="text-[11px] font-bold text-gain mt-1">{msg[r.id]}</p>}
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-muted font-semibold">Koi IPO nahi mila.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
