"use client";

import { useMemo, useState } from "react";
import type { CalcSettings } from "@/lib/types";
import { compact, money, pct, yearlyScheme } from "@/lib/calc";
import { useI18n } from "@/components/I18nProvider";
import { translateText } from "@/lib/i18n/dictionaries";
import { DONUT_COLORS, Donut, InlineNote, Panel, Row, ScheduleTable, Segmented, SliderField } from "./calcUi";

type DepositUnit = "yearly" | "monthly";

/** Public Provident Fund: 15-year lock-in, extendable in blocks of five years. */
export default function PpfCalculator({ settings }: { settings: CalcSettings }) {
  const { locale } = useI18n();
  const [unit, setUnit] = useState<DepositUnit>("yearly");
  const [yearly, setYearly] = useState(150000);
  const [monthly, setMonthly] = useState(12500);
  const [rate, setRate] = useState(settings.ppfRate);
  const [years, setYears] = useState(15);

  const deposit = unit === "yearly" ? yearly : Math.min(settings.ppfMaxYearly, Math.max(0, monthly) * 12);
  const tenure = Math.max(15, Math.min(50, Math.round(years)));

  const result = useMemo(
    () => yearlyScheme({ yearlyDeposit: deposit, annualRatePct: rate, years: tenure, depositYears: tenure, compoundsPerYear: 1 }),
    [deposit, rate, tenure]
  );

  const rows = result.rows.map((row) => [
    translateText(locale, "Year {year}", { year: row.year }),
    compact(row.deposit),
    compact(row.interest),
    compact(row.closing),
  ]);

  return (
    <div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <div>
            <span className="text-sm font-medium text-gray-700">{translateText(locale, "Deposit")}</span>
            <div className="mt-1">
              <Segmented<DepositUnit>
                ariaLabel="Deposit frequency"
                value={unit}
                onChange={setUnit}
                options={[
                  { value: "yearly", label: "Per year" },
                  { value: "monthly", label: "Per month" },
                ]}
              />
            </div>
          </div>
          {unit === "yearly" ? (
            <SliderField
              label="Yearly deposit (₹)"
              value={yearly}
              onChange={setYearly}
              min={settings.ppfMinYearly}
              max={settings.ppfMaxYearly}
              step={500}
              hint={translateText(locale, "Minimum {min}, maximum {max} per financial year.", {
                min: money(settings.ppfMinYearly),
                max: money(settings.ppfMaxYearly),
              })}
            />
          ) : (
            <SliderField
              label="Monthly deposit (₹)"
              value={monthly}
              onChange={setMonthly}
              min={50}
              max={Math.round(settings.ppfMaxYearly / 12)}
              step={50}
              hint={translateText(locale, "Monthly deposits add up to {amount} a year.", {
                amount: money(deposit),
              })}
            />
          )}
          <SliderField
            label="Interest rate (% per year)"
            value={rate}
            onChange={setRate}
            min={1}
            max={12}
            step={0.1}
            hint={translateText(locale, "Revised every quarter by the government — currently {rate}.", {
              rate: pct(settings.ppfRate),
            })}
          />
          <SliderField
            label="Tenure (years)"
            value={years}
            onChange={setYears}
            min={15}
            max={50}
            step={5}
            hint="15 years is the lock-in; extensions come in blocks of five years."
          />
        </div>

        <div>
          <Panel
            label="Maturity value"
            value={money(result.maturity)}
            sub={translateText(locale, "{tenure} years at {rate}", { tenure, rate: pct(rate) })}
          >
            <Row label="Total deposited" value={money(result.totalDeposit)} />
            <Row label="Total interest" value={money(result.totalInterest)} accent />
            <Row
              label="Interest as % of deposit"
              value={`${result.totalDeposit > 0 ? ((result.totalInterest / result.totalDeposit) * 100).toFixed(1) : "0.0"}%`}
            />
            <Row label="80C deduction used" value={money(Math.min(deposit, settings.deduction80C))} />
            <Row label="Tax on maturity" value={translateText(locale, "Nil (EEE)")} />
          </Panel>
          <Donut
            parts={[
              { label: "Deposited", value: result.totalDeposit, color: DONUT_COLORS.base },
              { label: "Interest", value: result.totalInterest, color: DONUT_COLORS.accent },
            ]}
            centerValue={compact(result.maturity)}
            centerLabel="maturity"
          />
          <InlineNote>
            {translateText(
              locale,
              "PPF interest is credited on 31 March each year on the lowest balance between the 5th and the end of the month, so this projection assumes one deposit per year and annual compounding — close to the passbook figure, not always identical to the rupee."
            )}
          </InlineNote>
        </div>
      </div>

      <ScheduleTable
        title="Year-wise PPF balance"
        columns={["Year", "Deposit", "Interest", "Closing balance"]}
        rows={rows}
      />
    </div>
  );
}
