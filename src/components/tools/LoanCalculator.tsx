"use client";

import { useMemo, useState } from "react";
import { amortise, compact, money, safeNumber } from "@/lib/calc";
import { useI18n } from "@/components/I18nProvider";
import { translateText } from "@/lib/i18n/dictionaries";
import { DONUT_COLORS, Donut, InlineNote, Panel, Row, ScheduleTable, Segmented, SliderField } from "./calcUi";

type LoanMode = "personal" | "home";

const PRESETS: Record<LoanMode, { amount: number; rate: number; years: number; maxYears: number; maxAmount: number }> = {
  personal: { amount: 500000, rate: 10.5, years: 5, maxYears: 7, maxAmount: 5000000 },
  home: { amount: 5000000, rate: 8.5, years: 20, maxYears: 30, maxAmount: 50000000 },
};

export default function LoanCalculator({ initialMode = "home" }: { initialMode?: LoanMode }) {
  const { locale } = useI18n();
  const [mode, setMode] = useState<LoanMode>(initialMode);
  const [amount, setAmount] = useState(PRESETS[initialMode].amount);
  const [rate, setRate] = useState(PRESETS[initialMode].rate);
  const [years, setYears] = useState(PRESETS[initialMode].years);
  const [extra, setExtra] = useState(0);

  const preset = PRESETS[mode];

  const result = useMemo(
    () => amortise(amount, rate, Math.round(Math.max(0.5, years) * 12), extra),
    [amount, rate, years, extra]
  );

  const switchMode = (next: LoanMode) => {
    setMode(next);
    setAmount(PRESETS[next].amount);
    setRate(PRESETS[next].rate);
    setYears(PRESETS[next].years);
    setExtra(0);
  };

  const principalPaid = Math.max(0, safeNumber(amount));
  const scheduleRows = result.schedule.map((row) => [
    translateText(locale, "Year {year}", { year: row.year }),
    compact(row.opening),
    compact(row.interest),
    compact(row.principal),
    row.extra > 0 ? compact(row.extra) : "—",
    compact(row.closing),
  ]);

  return (
    <div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <Segmented<LoanMode>
            ariaLabel="Loan type"
            value={mode}
            onChange={switchMode}
            options={[
              { value: "home", label: "Home loan" },
              { value: "personal", label: "Personal loan" },
            ]}
          />

          <SliderField
            label="Loan amount (₹)"
            value={amount}
            onChange={setAmount}
            min={10000}
            max={preset.maxAmount}
            step={10000}
          />
          <SliderField
            label="Interest rate (% per year)"
            value={rate}
            onChange={setRate}
            min={1}
            max={30}
            step={0.05}
            hint={mode === "home" ? "Most home loans run 8.35%–9.5%." : "Personal loans usually run 10.5%–24%."}
          />
          <SliderField
            label="Tenure (years)"
            value={years}
            onChange={setYears}
            min={1}
            max={preset.maxYears}
            step={1}
          />
          <SliderField
            label="Part-payment every year (₹)"
            value={extra}
            onChange={setExtra}
            min={0}
            max={Math.max(12000, Math.round(amount / 10))}
            step={6000}
            hint="Optional. Even one extra EMI a year cuts the tenure sharply."
          />
        </div>

        <div>
          <Panel
            label={mode === "home" ? "Home loan EMI" : "Personal loan EMI"}
            value={money(result.emi, 2)}
            sub={translateText(
              locale,
              Math.round(years) === 1 ? "per month for {years} year" : "per month for {years} years",
              { years: Math.round(years) }
            )}
          >
            <Row label="Loan amount" value={money(principalPaid)} />
            <Row label="Total interest" value={money(result.totalInterest)} accent />
            <Row label="Total payment" value={money(result.totalPayment)} />
            <Row
              label="Loan closes in"
              value={translateText(locale, "{years}y {months}m", {
                years: Math.floor(result.monthsTaken / 12),
                months: result.monthsTaken % 12,
              })}
            />
            {extra > 0 ? (
              <>
                <Row label="Years saved by part-payment" value={result.yearsSaved.toFixed(1)} accent />
                <Row label="Interest saved" value={money(result.interestSaved)} accent />
              </>
            ) : null}
          </Panel>
          <Donut
            parts={[
              { label: "Principal", value: principalPaid - result.partPaidTotal, color: DONUT_COLORS.base },
              { label: "Interest", value: result.totalInterest, color: DONUT_COLORS.accent },
              { label: "Part-payments", value: result.partPaidTotal, color: DONUT_COLORS.extra },
            ]}
            centerValue={compact(result.totalPayment)}
            centerLabel="total payment"
          />
          {result.negativeAmortisation ? (
            <InlineNote>
              {translateText(
                locale,
                "At {rate}% the EMI does not cover the monthly interest, so this loan would never be repaid. Lower the rate or increase the tenure.",
                { rate }
              )}
            </InlineNote>
          ) : null}
        </div>
      </div>

      <ScheduleTable
        title="Year-wise amortisation schedule"
        columns={["Year", "Opening balance", "Interest", "Principal", "Part-payment", "Closing balance"]}
        rows={scheduleRows}
      />
    </div>
  );
}
