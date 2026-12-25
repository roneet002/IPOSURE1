"use client";

import { useMemo, useState } from "react";
import { convertCurrency } from "@/lib/calc";
import type { CurrencyRate } from "@/lib/types";
import { useI18n } from "@/components/I18nProvider";
import { translateText } from "@/lib/i18n/dictionaries";
import { InlineNote, NumberField, Panel, Row, SelectField } from "./calcUi";

function decimalsFor(value: number): number {
  const abs = Math.abs(value);
  if (abs === 0) return 2;
  if (abs < 0.01) return 6;
  if (abs < 1) return 4;
  return 2;
}

function amountLabel(value: number, code: string): string {
  const formatted = value.toLocaleString("en-IN", {
    minimumFractionDigits: decimalsFor(value),
    maximumFractionDigits: decimalsFor(value),
  });
  return code === "INR" ? `₹${formatted}` : `${formatted} ${code}`;
}

function formatAsOf(value: string | null, locale: "en" | "hinglish" | "hi"): string {
  if (!value) return translateText(locale, "date not recorded");
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return translateText(locale, "date not recorded");
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
}

export default function CurrencyConverter({ rates }: { rates: CurrencyRate[] }) {
  const { locale } = useI18n();
  const [amount, setAmount] = useState(100);
  const [from, setFrom] = useState("USD");
  const [to, setTo] = useState("INR");

  const available = useMemo(() => rates.filter((rate) => rate.inrPerUnit > 0), [rates]);
  const byCode = useMemo(() => new Map(available.map((rate) => [rate.code, rate])), [available]);
  const options = useMemo(
    () => available.map((rate) => ({ value: rate.code, label: `${rate.code} — ${rate.name}` })),
    [available]
  );

  if (!available.length) {
    return (
      <p className="rounded-xl border border-gray-200 bg-white p-5 text-sm text-gray-600">
        {translateText(
          locale,
          "The reference rates have not been synced yet. Our daily job fills them from the ECB, so try again shortly."
        )}
      </p>
    );
  }

  const fromEntry = byCode.get(from) ?? byCode.get("USD") ?? available[0];
  const fallbackTo = fromEntry.code === "INR" ? "USD" : "INR";
  const toEntry = byCode.get(to) && to !== fromEntry.code ? byCode.get(to)! : byCode.get(fallbackTo) ?? available[0];
  // Never offer the other side's currency — a same-currency conversion is a no-op the user can
  // only make by mistake.
  const fromOptions = options.filter((option) => option.value !== toEntry.code);
  const toOptions = options.filter((option) => option.value !== fromEntry.code);

  const converted = convertCurrency(amount, fromEntry.inrPerUnit, toEntry.inrPerUnit);
  const unitRate = convertCurrency(1, fromEntry.inrPerUnit, toEntry.inrPerUnit);
  const inverseRate = unitRate > 0 ? 1 / unitRate : 0;
  const sources = [...new Set([fromEntry.source, toEntry.source].filter((source) => source && source !== "base currency"))];
  // A conversion is only as fresh as its stalest leg — the ECB date and the open.er-api date differ.
  const asOf = fromEntry.asOf && toEntry.asOf
    ? fromEntry.asOf < toEntry.asOf
      ? fromEntry.asOf
      : toEntry.asOf
    : fromEntry.asOf ?? toEntry.asOf;

  return (
    <div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <NumberField
            label={translateText(locale, "Amount in {code}", { code: fromEntry.code })}
            value={amount}
            onChange={setAmount}
            min={0}
            step={fromEntry.code === "INR" ? 500 : 10}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <SelectField label="From" value={fromEntry.code} onChange={setFrom} options={fromOptions} />
            <SelectField label="To" value={toEntry.code} onChange={setTo} options={toOptions} />
          </div>
          <button
            type="button"
            onClick={() => {
              setFrom(toEntry.code);
              setTo(fromEntry.code);
            }}
            className="inline-flex items-center rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:border-orange-300 hover:text-orange-700"
          >
            {translateText(locale, "Swap {from} and {to}", { from: fromEntry.code, to: toEntry.code })}
          </button>
          <InlineNote>
            {translateText(
              locale,
              "Rates are daily reference rates, not what a bank, card or money-transfer app will charge you. Those add a markup that is usually 1-3.5% on top, plus their own fixed fee."
            )}
          </InlineNote>
        </div>

        <div>
          <Panel
            label="Converted amount"
            value={amountLabel(converted, toEntry.code)}
            sub={translateText(locale, "{amount} at the reference rate", {
              amount: amountLabel(amount, fromEntry.code),
            })}
            note={`${translateText(locale, "Reference rate")} ${formatAsOf(asOf, locale)}${sources.length ? ` · ${sources.join(" · ")}` : ""}`}
          >
            <Row
              label={translateText(locale, "1 {from} equals", { from: fromEntry.code })}
              value={amountLabel(unitRate, toEntry.code)}
              accent
            />
            <Row
              label={translateText(locale, "1 {to} equals", { to: toEntry.code })}
              value={amountLabel(inverseRate, fromEntry.code)}
            />
            <Row
              label={translateText(locale, "Rupees per 1 {from}", { from: fromEntry.code })}
              value={`₹${fromEntry.inrPerUnit.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 6 })}`}
            />
          </Panel>

          <div className="mt-4 rounded-xl border border-gray-100 bg-white p-4">
            <p className="text-sm font-semibold text-gray-900">{translateText(locale, "Reference rates — rupees per unit")}</p>
            <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
              {available.map((rate) => (
                <div
                  key={rate.code}
                  className="flex items-baseline justify-between gap-3 border-b border-gray-100 pb-1.5"
                >
                  <dt className="text-gray-600">
                    {rate.code} <span className="text-xs text-gray-400">{rate.name}</span>
                  </dt>
                  <dd className="text-right font-medium tabular-nums text-gray-900">
                    ₹{rate.inrPerUnit.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 4 })}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
