"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/admin-client";

interface IpoLite {
  id: number;
  name: string;
}

interface Step {
  id: number;
  ipo_id: number;
  step_no: number;
  step_name: string;
  step_desc: string | null;
  step_status: "done" | "pending";
  done_date: string | null;
}

export default function TimelineAdminPage() {
  const [ipos, setIpos] = useState<IpoLite[]>([]);
  const [selected, setSelected] = useState<number | "">("");
  const [steps, setSteps] = useState<Step[]>([]);
  const [msg, setMsg] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch<IpoLite[]>("/api/admin/ipos")
      .then((list) => setIpos(list.map((i) => ({ id: i.id, name: i.name }))))
      .catch((e) => setError(e.message));
  }, []);

  async function loadSteps(id: number) {
    setSelected(id);
    setMsg("");
    setError("");
    try {
      const s = await apiFetch<Step[]>(`/api/admin/timeline/${id}`);
      setSteps(s);
    } catch (e) {
      setError((e as Error).message);
    }
  }

  function setStep(no: number, patch: Partial<Step>) {
    setSteps((arr) => arr.map((s) => (s.step_no === no ? { ...s, ...patch } : s)));
  }

  async function save() {
    if (selected === "") return;
    setSaving(true);
    setMsg("");
    try {
      await apiFetch(`/api/admin/timeline/${selected}`, {
        method: "PUT",
        body: JSON.stringify({
          steps: steps.map((s) => ({
            step_no: s.step_no,
            step_name: s.step_name,
            step_desc: s.step_desc,
            step_status: s.step_status,
            done_date: s.done_date,
          })),
        }),
      });
      setMsg("Timeline saved ✔");
    } catch (err) {
      setMsg((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <h1 className="font-black text-xl text-ink">Allotment Timeline</h1>
      <p className="text-sm text-muted mt-1">Har IPO ke 4 steps (Open → Close → Allotment → Listing) yahan edit karo.</p>
      {error && <p className="text-sm font-bold text-loss mt-3">{error}</p>}

      <div className="flex flex-wrap items-center gap-3 mt-5">
        <select
          className="admin-input max-w-xs"
          value={selected}
          onChange={(e) => {
            const v = e.target.value;
            if (v !== "") loadSteps(Number(v));
          }}
        >
          <option value="">— Select IPO —</option>
          {ipos.map((i) => (
            <option key={i.id} value={i.id}>{i.name}</option>
          ))}
        </select>
        {steps.length > 0 && (
          <button className="admin-btn" disabled={saving} onClick={save}>
            {saving ? "Saving..." : "Save timeline"}
          </button>
        )}
      </div>
      {msg && <p className="text-sm font-bold text-gain mt-3">{msg}</p>}

      {steps.length > 0 && (
        <div className="space-y-3 mt-5">
          {steps.map((s) => (
            <div key={s.step_no} className="bg-white border border-line rounded-xl p-4 grid sm:grid-cols-[40px_1fr_2fr_150px_150px] gap-3 items-start">
              <span className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black ${s.step_status === "done" ? "bg-gain text-white" : "bg-soft border border-line text-muted"}`}>
                {s.step_no}
              </span>
              <input
                className="admin-input"
                value={s.step_name}
                onChange={(e) => setStep(s.step_no, { step_name: e.target.value })}
                aria-label={`Step ${s.step_no} name`}
              />
              <input
                className="admin-input"
                value={s.step_desc ?? ""}
                onChange={(e) => setStep(s.step_no, { step_desc: e.target.value })}
                aria-label={`Step ${s.step_no} description`}
              />
              <select
                className="admin-input"
                value={s.step_status}
                onChange={(e) => setStep(s.step_no, { step_status: e.target.value as Step["step_status"] })}
              >
                <option value="pending">Pending</option>
                <option value="done">Done</option>
              </select>
              <input
                className="admin-input"
                type="date"
                value={s.done_date?.slice(0, 10) ?? ""}
                onChange={(e) => setStep(s.step_no, { done_date: e.target.value || null })}
                aria-label={`Step ${s.step_no} done date`}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
