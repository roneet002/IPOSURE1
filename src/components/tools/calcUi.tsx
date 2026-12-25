"use client";

import type { ReactNode } from "react";
import { compact } from "@/lib/calc";
import { useI18n } from "@/components/I18nProvider";
import { translateText } from "@/lib/i18n/dictionaries";

/**
 * Shared building blocks for the calculator pages so every tool looks the same:
 * inputs on the left, a dark result panel on the right, optional schedule table.
 */

export const inputClass =
  "w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 tabular-nums focus:border-orange-400 focus:outline-none";

export function NumberField({
  label,
  value,
  onChange,
  min = 0,
  max,
  step = 1,
  hint,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  hint?: string;
}) {
  const { locale } = useI18n();
  return (
    <label className="block">
      <span className="text-sm font-medium text-gray-700">{translateText(locale, label)}</span>
      <input
        className={`${inputClass} mt-1`}
        type="number"
        min={min}
        max={max}
        step={step}
        value={Number.isFinite(value) ? value : 0}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      {hint ? <span className="mt-1 block text-xs text-gray-500">{translateText(locale, hint)}</span> : null}
    </label>
  );
}

/** Number box plus a range slider — the pattern every money/tenure input uses. */
export function SliderField({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  hint,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step?: number;
  hint?: string;
}) {
  const { locale } = useI18n();
  const clamped = Math.min(max, Math.max(min, Number.isFinite(value) ? value : min));
  return (
    <label className="block">
      <span className="text-sm font-medium text-gray-700">{translateText(locale, label)}</span>
      <input
        className={`${inputClass} mt-1`}
        type="number"
        min={min}
        max={max}
        step={step}
        value={Number.isFinite(value) ? value : 0}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      <input
        className="mt-2 w-full accent-orange-600"
        type="range"
        min={min}
        max={max}
        step={step}
        value={clamped}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      {hint ? <span className="mt-1 block text-xs text-gray-500">{translateText(locale, hint)}</span> : null}
    </label>
  );
}

export function SelectField<T extends string>({
  label,
  value,
  onChange,
  options,
  hint,
}: {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string }[];
  hint?: string;
}) {
  const { locale } = useI18n();
  return (
    <label className="block">
      <span className="text-sm font-medium text-gray-700">{translateText(locale, label)}</span>
      <select className={`${inputClass} mt-1`} value={value} onChange={(event) => onChange(event.target.value as T)}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {translateText(locale, option.label)}
          </option>
        ))}
      </select>
      {hint ? <span className="mt-1 block text-xs text-gray-500">{translateText(locale, hint)}</span> : null}
    </label>
  );
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel?: string;
}) {
  const { locale } = useI18n();
  return (
    <div className="inline-flex flex-wrap rounded-lg bg-gray-100 p-1 text-sm" role="group" aria-label={ariaLabel ? translateText(locale, ariaLabel) : undefined}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(option.value)}
          aria-pressed={value === option.value}
          className={`rounded-md px-4 py-1.5 font-medium ${
            value === option.value ? "bg-white text-[#1a3a5c] shadow-sm" : "text-gray-500 hover:text-gray-700"
          }`}
        >
          {translateText(locale, option.label)}
        </button>
      ))}
    </div>
  );
}

/** Dark result card. `value` is the headline number, children are the detail rows. */
export function Panel({
  label,
  value,
  sub,
  children,
  note,
}: {
  label: string;
  value: string;
  sub?: string;
  children?: ReactNode;
  note?: string;
}) {
  const { locale } = useI18n();
  return (
    <div className="h-fit rounded-xl bg-gradient-to-br from-[#102b46] to-[#1c3f66] p-6 text-white">
      <p className="text-xs uppercase tracking-wide text-blue-200">{translateText(locale, label)}</p>
      <p className="mt-1 text-3xl font-bold tabular-nums">{value}</p>
      {sub ? <p className="mt-1 text-sm text-blue-100/80">{translateText(locale, sub)}</p> : null}
      {children ? <dl className="mt-5 space-y-3 text-sm">{children}</dl> : null}
      {note ? <p className="mt-5 text-[11px] leading-relaxed text-blue-200/70">{translateText(locale, note)}</p> : null}
    </div>
  );
}

export function Row({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  const { locale } = useI18n();
  return (
    <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-2">
      <dt className="text-blue-100/80">{translateText(locale, label)}</dt>
      <dd className={`text-right font-semibold tabular-nums ${accent ? "text-orange-300" : "text-white"}`}>{value}</dd>
    </div>
  );
}

/** Same row, for the light cards that sit outside the dark panel. */
export function PlainRow({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  const { locale } = useI18n();
  return (
    <div className="flex items-center justify-between gap-3 border-b border-gray-100 pb-2">
      <dt className="text-gray-600">{translateText(locale, label)}</dt>
      <dd className={`text-right font-semibold tabular-nums ${accent ? "text-emerald-700" : "text-gray-900"}`}>
        {value}
      </dd>
    </div>
  );
}

export function ScheduleTable({
  title,
  columns,
  rows,
}: {
  title: string;
  columns: string[];
  rows: (string | number)[][];
}) {
  const { locale } = useI18n();
  if (rows.length === 0) return null;
  return (
    <div className="mt-6 overflow-hidden rounded-xl border border-gray-100 bg-white">
      <p className="border-b border-gray-100 px-4 py-3 text-sm font-semibold text-gray-900">{translateText(locale, title)}</p>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
            <tr>
              {columns.map((column) => (
                <th key={column} className="whitespace-nowrap px-4 py-2 text-right font-medium first:text-left">
                  {translateText(locale, column)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {rows.map((row, index) => (
              <tr key={index} className="hover:bg-orange-50/40">
                {row.map((cell, cellIndex) => (
                  <td
                    key={cellIndex}
                    className={`whitespace-nowrap px-4 py-2 tabular-nums text-gray-700 ${
                      cellIndex === 0 ? "text-left font-medium text-gray-900" : "text-right"
                    }`}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function InlineNote({ children }: { children: ReactNode }) {
  return (
    <p className="mt-4 rounded-lg bg-orange-50 px-3 py-2 text-xs leading-relaxed text-orange-900">{children}</p>
  );
}

/** Donut palette: brand navy for money in, accent orange for interest/gains, emerald for extras. */
export const DONUT_COLORS = { base: "#1a3a5c", accent: "#f97316", extra: "#10b981" };

export interface DonutPart {
  label: string;
  value: number;
  color: string;
}

/**
 * Ring chart with a legend, drawn with plain SVG so no chart library is needed.
 * Sits in its own white card under the dark result panel.
 */
export function Donut({
  parts,
  centerValue,
  centerLabel,
}: {
  parts: DonutPart[];
  centerValue?: string;
  centerLabel?: string;
}) {
  const { locale } = useI18n();
  const shown = parts.filter((part) => Math.max(0, part.value) > 0);
  const total = shown.reduce((sum, part) => sum + part.value, 0);
  if (total <= 0) return null;

  const segments = shown.map((part, index) => {
    const before = shown.slice(0, index).reduce((sum, previous) => sum + previous.value, 0);
    return { ...part, pct: (part.value / total) * 100, offset: (before / total) * 100 };
  });

  return (
    <div className="mt-4 rounded-xl border border-gray-100 bg-white p-5">
      <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
        <div className="relative h-36 w-36 shrink-0">
          <svg viewBox="0 0 42 42" className="h-full w-full -rotate-90" role="img" aria-label={translateText(locale, "Split of the total")}>
            <circle cx="21" cy="21" r="15.9155" fill="none" stroke="#eef2f7" strokeWidth="5.5" />
            {segments.map((segment) => (
              <circle
                key={segment.label}
                cx="21"
                cy="21"
                r="15.9155"
                fill="none"
                stroke={segment.color}
                strokeWidth="5.5"
                pathLength={100}
                strokeDasharray={`${segment.pct} ${100 - segment.pct}`}
                strokeDashoffset={-segment.offset}
              />
            ))}
          </svg>
          {centerValue ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-lg font-bold tabular-nums text-gray-900">{centerValue}</span>
              <span className="text-[10px] uppercase tracking-wide text-gray-500">{centerLabel ? translateText(locale, centerLabel) : null}</span>
            </div>
          ) : null}
        </div>
        <ul className="min-w-[11rem] flex-1 space-y-2 text-sm">
          {segments.map((segment) => (
            <li key={segment.label} className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-gray-600">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: segment.color }} />
                {translateText(locale, segment.label)}
              </span>
              <span className="font-semibold tabular-nums text-gray-900">
                {compact(segment.value)} · {segment.pct.toFixed(1)}%
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
