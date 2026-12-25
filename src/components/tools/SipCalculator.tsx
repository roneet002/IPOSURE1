"use client";

import { useMemo, useState } from "react";
import { compact } from "@/lib/calc";
import { useUrlParam } from "@/lib/use-url-param";
import { useI18n } from "@/components/I18nProvider";
import { translateText } from "@/lib/i18n/dictionaries";
import { DONUT_COLORS, Donut, Segmented, SliderField } from "./calcUi";

type Mode = "SIP" | "LUMP_SUM";

const inr = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
const inr2 = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });

export default function SipCalculator({
  initialMode = "SIP",
  initialRate,
}: {
  initialMode?: Mode;
  initialRate?: number | null;
}) {
  const { locale } = useI18n();
  const [monthly, setMonthly] = useState(5000);
  const [lumpsum, setLumpsum] = useState(100000);
  const [years, setYears] = useState(10);
  const [rate, setRate] = useState(() => {
    const value = Number(initialRate);
    return Number.isFinite(value) && value > 0 ? Math.min(30, Math.max(1, Math.round(value * 10) / 10)) : 12;
  });

  // `/tools/sip-calculator?mode=lumpsum` opens the lump-sum tab. The server used to read that
  // query itself, which made all fifteen tool pages render per request instead of coming from the
  // CDN cache, so the URL only chooses the starting tab here — and a click always outranks it.
  const urlMode = useUrlParam("mode");
  const [chosen, setChosen] = useState<Mode | null>(null);
  const mode: Mode = chosen ?? (urlMode === "lumpsum" ? "LUMP_SUM" : initialMode);

  const result = useMemo(() => {
    const safeYears = Math.max(0.1, years);
    const r = Math.max(0, rate) / 100;
    let invested: number;
    let future: number;

    if (mode === "SIP") {
      const months = Math.round(safeYears * 12);
      const i = r / 12;
      invested = Math.max(0, monthly) * months;
      future = i === 0 ? invested : Math.max(0, monthly) * ((Math.pow(1 + i, months) - 1) / i) * (1 + i);
    } else {
      invested = Math.max(0, lumpsum);
      future = invested * Math.pow(1 + r, safeYears);
    }
    const gains = future - invested;
    const pct = invested > 0 ? (gains / invested) * 100 : 0;
    return { invested, future, gains, pct, safeYears };
  }, [mode, monthly, lumpsum, years, rate]);

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <div className="space-y-4">
        <Segmented<Mode>
          ariaLabel="Investment mode"
          value={mode}
          onChange={setChosen}
          options={[
            { value: "SIP", label: "SIP" },
            { value: "LUMP_SUM", label: "Lumpsum" },
          ]}
        />

        {mode === "SIP" ? (
          <SliderField
            label="Monthly SIP (₹)"
            value={monthly}
            onChange={setMonthly}
            min={500}
            max={200000}
            step={500}
            hint="Most funds allow a SIP from ₹500 a month."
          />
        ) : (
          <SliderField
            label="One-time amount (₹)"
            value={lumpsum}
            onChange={setLumpsum}
            min={10000}
            max={10000000}
            step={10000}
          />
        )}

        <SliderField label="Time period (years)" value={years} onChange={setYears} min={0.5} max={40} step={0.5} />

        <SliderField
          label="Expected annual return (%)"
          value={rate}
          onChange={setRate}
          min={1}
          max={30}
          step={0.5}
          hint="Equity funds have returned 10%–14% a year over long periods; debt funds 6%–8%."
        />
      </div>

      <div className="space-y-4">
        <div className="bg-gradient-to-br from-[#102b46] to-[#1c3f66] text-white rounded-xl p-6 h-fit">
          <p className="text-xs uppercase tracking-wide text-blue-200">{translateText(locale, "Estimated future value")}</p>
          <p className="text-3xl font-bold tabular-nums mt-1">₹{inr.format(result.future)}</p>
          <dl className="mt-5 space-y-3 text-sm">
            <Row label={mode === "SIP" ? "Total invested" : "Amount invested"} value={`₹${inr.format(result.invested)}`} />
            <Row label="Wealth gained" value={`₹${inr.format(result.gains)}`} accent />
            <Row label="Return on investment" value={`${inr2.format(result.pct)}%`} />
            <Row
              label={mode === "SIP" ? "Monthly instalments" : "Compounded yearly"}
              value={
                mode === "SIP"
                  ? `${Math.round(result.safeYears * 12)} × ₹${inr.format(monthly)}`
                  : translateText(locale, "{years} years @ {rate}%", { years: result.safeYears, rate })
              }
            />
          </dl>
          <p className="text-[11px] text-blue-200/70 mt-5 leading-relaxed">
            {translateText(
              locale,
              "Calculations assume returns are reinvested and are not adjusted for inflation or tax. Mutual fund returns are market-linked — this is an illustration, not advice."
            )}
          </p>
        </div>
        <Donut
          parts={[
            { label: "Invested amount", value: result.invested, color: DONUT_COLORS.base },
            { label: "Est. returns", value: Math.max(0, result.gains), color: DONUT_COLORS.accent },
          ]}
          centerValue={compact(result.future)}
          centerLabel="future value"
        />
      </div>
    </div>
  );
}

function Row({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  const { locale } = useI18n();
  return (
    <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-2">
      <dt className="text-blue-100/80">{translateText(locale, label)}</dt>
      <dd className={`font-semibold tabular-nums ${accent ? "text-orange-300" : "text-white"}`}>{value}</dd>
    </div>
  );
}
