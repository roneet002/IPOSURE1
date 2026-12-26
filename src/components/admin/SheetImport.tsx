"use client";

import { useRef, useState } from "react";
import type { SheetReport, SheetRowAction } from "@/lib/admin/sheet-types";

/**
 * Excel in / Excel out for one admin section. The two buttons post the same
 * multipart form and differ only by `mode`, so a sheet is always previewed
 * before it is allowed to write. Uses raw fetch (not apiFetch) because the
 * body is FormData, not JSON.
 */

const ACTION_STYLES: Record<SheetRowAction, string> = {
  created: "text-gain",
  updated: "text-brand",
  unchanged: "text-muted",
  failed: "text-loss",
};

export default function SheetImport({ resource, label }: { resource: string; label: string }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState("");
  const [report, setReport] = useState<SheetReport | null>(null);
  const [error, setError] = useState("");
  const [pending, setPending] = useState<"" | "preview" | "apply">("");

  async function submit(mode: "preview" | "apply") {
    const file = inputRef.current?.files?.[0];
    setError("");
    setReport(null);
    if (!file) {
      setError("Pehle ek .xlsx file chuno.");
      return;
    }
    setPending(mode);
    try {
      const form = new FormData();
      form.set("resource", resource);
      form.set("mode", mode);
      form.set("file", file);
      const res = await fetch("/api/admin/sheet", {
        method: "POST",
        body: form,
        credentials: "include",
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        window.location.href = "/admin/login";
        return;
      }
      if (!res.ok) {
        setError((data as { error?: string }).error || "Import fail ho gaya.");
        return;
      }
      setReport(data as SheetReport);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setPending("");
    }
  }

  return (
    <section className="bg-white border border-line rounded-xl p-5 mt-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-black text-sm text-ink">Excel se bulk data ({label})</h2>
          <p className="mt-1 text-xs text-muted leading-relaxed max-w-2xl">
            Sheet download karo, rows bharo, yahan upload karo. Pehle <strong>Preview</strong> — kuch
            save nahi hota — fir <strong>Import karo</strong>. Jo cell khali chhoda woh column us row
            ke liye ignore hota hai (purani value barqarar), sirf bhare hue cell update hote hain.
          </p>
        </div>
        <a
          href={`/api/admin/sheet?resource=${resource}`}
          className="admin-btn-ghost !py-1.5 !text-xs whitespace-nowrap"
        >
          ⬇ Download Excel
        </a>
      </div>

      <div className="flex flex-wrap items-center gap-2 mt-4">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="admin-btn-ghost !py-2 !text-xs"
        >
          {fileName || "Choose .xlsx file"}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          className="hidden"
          onChange={(e) => {
            setFileName(e.target.files?.[0]?.name ?? "");
            setReport(null);
            setError("");
          }}
        />
        <button
          type="button"
          onClick={() => submit("preview")}
          disabled={!!pending}
          className="admin-btn-ghost !py-2 !text-xs disabled:opacity-60"
        >
          {pending === "preview" ? "Padh rahe hain…" : "Preview"}
        </button>
        <button
          type="button"
          onClick={() => submit("apply")}
          disabled={!!pending}
          className="admin-btn !py-2 !text-xs disabled:opacity-60"
        >
          {pending === "apply" ? "Import ho raha hai…" : "Import karo"}
        </button>
      </div>

      {error && (
        <p className="mt-3 rounded-lg border border-loss/30 bg-loss/5 px-3 py-2 text-xs font-semibold text-loss">
          {error}
        </p>
      )}

      {report && <Report report={report} />}
    </section>
  );
}

function Report({ report }: { report: SheetReport }) {
  const counts: [string, number][] = [
    ["new", report.created],
    [report.applied ? "updated" : "update honge", report.updated],
    ["unchanged", report.unchanged],
    ["failed", report.failed],
  ];

  return (
    <div className="mt-4 space-y-3">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="rounded-lg bg-ink px-3 py-1.5 font-bold text-white">
          {report.applied ? "Sheet live ho gayi" : "Preview — kuch save nahi hua"}
        </span>
        {counts.map(([label, value]) => (
          <span key={label} className="rounded-lg border border-line bg-white px-2.5 py-1 font-semibold text-muted">
            {value} {label}
          </span>
        ))}
        {report.ignored.length > 0 && (
          <span className="rounded-lg border border-line-dark bg-soft px-2.5 py-1 font-semibold text-muted">
            {report.ignored.length} column ignore: {report.ignored.slice(0, 6).join(", ")}
            {report.ignored.length > 6 ? "…" : ""}
          </span>
        )}
      </div>

      {report.results.length > 0 && (
        <div className="max-h-72 overflow-y-auto rounded-lg border border-line">
          <table className="w-full text-[12px] min-w-[560px]">
            <thead className="sticky top-0 bg-soft text-left text-muted">
              <tr>
                <th className="px-3 py-2 font-bold">Row</th>
                <th className="px-3 py-2 font-bold">Entry</th>
                <th className="px-3 py-2 font-bold">Result</th>
                <th className="px-3 py-2 font-bold">Fields / problem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {report.results.map((result) => (
                <tr key={`${result.row}-${result.label}`}>
                  <td className="px-3 py-2 text-muted">{result.row}</td>
                  <td className="px-3 py-2 font-bold text-ink max-w-[220px] truncate">{result.label}</td>
                  <td className={`px-3 py-2 font-bold ${ACTION_STYLES[result.action]}`}>{result.action}</td>
                  <td className="px-3 py-2 text-muted">
                    {result.error ?? (result.changed.length ? result.changed.join(", ") : "—")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
