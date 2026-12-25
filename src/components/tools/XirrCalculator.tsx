"use client";

import { useMemo, useState } from "react";
import { compact, money, pct, xirr, type CashFlow } from "@/lib/calc";
import { useI18n } from "@/components/I18nProvider";
import { translateText } from "@/lib/i18n/dictionaries";
import { DONUT_COLORS, Donut, InlineNote, Panel, Row, inputClass } from "./calcUi";

interface DraftFlow {
  date: string;
  amount: string;
}

const today = () => new Date().toISOString().slice(0, 10);

function plusOneMonth(date: string): string {
  const parsed = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return date;
  parsed.setMonth(parsed.getMonth() + 1);
  return parsed.toISOString().slice(0, 10);
}

/** XIRR of irregular cash flows: money you put in is negative, money you get back is positive. */
export default function XirrCalculator() {
  const { locale } = useI18n();
  const [flows, setFlows] = useState<DraftFlow[]>([
    { date: today(), amount: "-100000" },
    { date: plusOneMonth(today()), amount: "110000" },
  ]);

  const parsed = useMemo<CashFlow[]>(
    () =>
      flows
        .map((flow) => ({ date: flow.date, amount: Number(String(flow.amount).replace(/[^0-9.\-]/g, "")) }))
        .filter((flow) => flow.date && Number.isFinite(flow.amount) && flow.amount !== 0),
    [flows]
  );

  const rate = useMemo(() => xirr(parsed), [parsed]);

  const invested = parsed.filter((flow) => flow.amount < 0).reduce((sum, flow) => sum - flow.amount, 0);
  const received = parsed.filter((flow) => flow.amount > 0).reduce((sum, flow) => sum + flow.amount, 0);
  const dates = parsed.map((flow) => new Date(flow.date).getTime()).filter((value) => Number.isFinite(value));
  const spanDays = dates.length > 1 ? (Math.max(...dates) - Math.min(...dates)) / 86400000 : 0;

  const update = (index: number, patch: Partial<DraftFlow>) =>
    setFlows((current) => current.map((flow, position) => (position === index ? { ...flow, ...patch } : flow)));

  const addRow = () =>
    setFlows((current) => {
      const last = current[current.length - 1];
      return [...current, { date: last ? plusOneMonth(last.date) : today(), amount: "" }];
    });

  const removeRow = (index: number) =>
    setFlows((current) => (current.length <= 2 ? current : current.filter((_, position) => position !== index)));

  return (
    <div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <p className="text-sm font-medium text-gray-700">{translateText(locale, "Your cash flows")}</p>
          <p className="mt-1 text-xs text-gray-500">
            {translateText(
              locale,
              "Use a minus sign for money you invested (SIP instalment, purchase) and a plain number for money you received (redemption, dividend, current value)."
            )}
          </p>

          <div className="mt-3 space-y-2">
            <div className="grid grid-cols-[1fr_1fr_auto] gap-2 text-xs font-medium text-gray-500">
              <span>{translateText(locale, "Date")}</span>
              <span className="text-right">{translateText(locale, "Amount (₹)")}</span>
              <span className="w-9" />
            </div>
            {flows.map((flow, index) => (
              <div key={index} className="grid grid-cols-[1fr_1fr_auto] items-center gap-2">
                <input
                  className={inputClass}
                  type="date"
                  value={flow.date}
                  onChange={(event) => update(index, { date: event.target.value })}
                  aria-label={translateText(locale, "Cash flow {index} date", { index: index + 1 })}
                />
                <input
                  className={`${inputClass} text-right`}
                  type="text"
                  inputMode="decimal"
                  placeholder="-10000"
                  value={flow.amount}
                  onChange={(event) => update(index, { amount: event.target.value })}
                  aria-label={translateText(locale, "Cash flow {index} amount", { index: index + 1 })}
                />
                <button
                  type="button"
                  onClick={() => removeRow(index)}
                  disabled={flows.length <= 2}
                  className="h-9 w-9 rounded-lg border border-gray-200 text-gray-400 hover:border-red-200 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label={translateText(locale, "Remove cash flow {index}", { index: index + 1 })}
                >
                  ×
                </button>
              </div>
            ))}
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={addRow}
              className="rounded-lg bg-[#1a3a5c] px-3 py-2 text-sm font-medium text-white hover:bg-[#14304b]"
            >
              + {translateText(locale, "Add a cash flow")}
            </button>
            <button
              type="button"
              onClick={() => setFlows((current) => (current.length <= 2 ? current : current.slice(0, 2)))}
              className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 hover:border-gray-300"
            >
              {translateText(locale, "Reset to two rows")}
            </button>
          </div>

          <InlineNote>
            {translateText(
              locale,
              "Last cash flow tip: add today's date with the current value of the investment as a positive number — that is how a mutual fund statement's XIRR is worked out."
            )}
          </InlineNote>
        </div>

        <div>
          <Panel
            label="XIRR (annualised return)"
            value={rate === null ? "—" : pct(rate)}
            sub={
              rate === null
                ? translateText(locale, "Add at least one outflow and one inflow")
                : translateText(locale, "{count} cash flows over {years} years", {
                    count: parsed.length,
                    years: (spanDays / 365).toFixed(2),
                  })
            }
          >
            <Row label="Total invested" value={money(invested)} />
            <Row label="Total received" value={money(received)} />
            <Row
              label={received - invested >= 0 ? "Net gain" : "Net loss"}
              value={money(Math.abs(received - invested))}
              accent
            />
            <Row
              label="Absolute return"
              value={invested > 0 ? pct(((received - invested) / invested) * 100) : "—"}
            />
            <Row label="Span" value={translateText(locale, "{days} days", { days: Math.round(spanDays) })} />
          </Panel>
          <Donut
            parts={
              received - invested >= 0
                ? [
                    { label: "Invested", value: invested, color: DONUT_COLORS.base },
                    { label: "Net gain", value: received - invested, color: DONUT_COLORS.accent },
                  ]
                : [
                    { label: "Received", value: received, color: DONUT_COLORS.base },
                    { label: "Net loss", value: invested - received, color: DONUT_COLORS.accent },
                  ]
            }
            centerValue={compact(Math.max(invested, received))}
            centerLabel={received - invested >= 0 ? "received" : "invested"}
          />
          <InlineNote>
            {translateText(
              locale,
              "XIRR gives every cash flow its own holding period, so it is the right number for SIPs, staggered purchases and part withdrawals. CAGR assumes a single lumpsum and understates or overstates returns when money moved in between."
            )}
          </InlineNote>
        </div>
      </div>
    </div>
  );
}
