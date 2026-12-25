"use client";

import { useMemo, useState } from "react";
import type { CalcSettings } from "@/lib/types";
import { compact, money, pct, yearlyScheme } from "@/lib/calc";
import { useI18n } from "@/components/I18nProvider";
import { translateText } from "@/lib/i18n/dictionaries";
import { DONUT_COLORS, Donut, InlineNote, Panel, Row, ScheduleTable, Segmented, SliderField } from "./calcUi";

type DepositUnit = "yearly" | "monthly";

/** Sukanya Samriddhi Yojana: deposits for 15 years, the account matures 21 years after opening. */
export default function SsyCalculator({ settings }: { settings: CalcSettings }) {
  const { locale } = useI18n();
  const [unit, setUnit] = useState<DepositUnit>("yearly");
  const [yearly, setYearly] = useState(150000);
  const [monthly, setMonthly] = useState(12500);
  const [rate, setRate] = useState(settings.ssyRate);
  const [totalYears, setTotalYears] = useState(settings.ssyMaturityYears);

  const deposit = unit === "yearly" ? yearly : Math.min(settings.ssyMaxYearly, Math.max(0, monthly) * 12);
  const years = Math.max(settings.ssyDepositYears, Math.min(40, Math.round(totalYears)));

  const result = useMemo(
    () =>
      yearlyScheme({
        yearlyDeposit: deposit,
        annualRatePct: rate,
        years,
        depositYears: settings.ssyDepositYears,
        compoundsPerYear: 4,
      }),
    [deposit, rate, years, settings.ssyDepositYears]
  );

  const rows = result.rows.map((row) => [
    translateText(locale, "Year {year}", { year: row.year }),
    row.deposit > 0 ? compact(row.deposit) : "—",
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
              min={settings.ssyMinYearly}
              max={settings.ssyMaxYearly}
              step={500}
              hint={translateText(locale, "Minimum {min}, maximum {max} per financial year.", {
                min: money(settings.ssyMinYearly),
                max: money(settings.ssyMaxYearly),
              })}
            />
          ) : (
            <SliderField
              label="Monthly deposit (₹)"
              value={monthly}
              onChange={setMonthly}
              min={25}
              max={Math.round(settings.ssyMaxYearly / 12)}
              step={25}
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
            hint={translateText(
              locale,
              "The government revises the SSY rate every quarter — currently {rate}. Update it from Admin → Calculator settings.",
              { rate: pct(settings.ssyRate) }
            )}
          />
          <SliderField
            label="Years since the account opened"
            value={years}
            onChange={setTotalYears}
            min={settings.ssyDepositYears}
            max={40}
            step={1}
            hint={translateText(
              locale,
              "Deposits stop after {depositYears} years; the account matures at {maturityYears} years and can then be extended.",
              { depositYears: settings.ssyDepositYears, maturityYears: settings.ssyMaturityYears }
            )}
          />
        </div>

        <div>
          <Panel
            label="Value at maturity"
            value={money(result.maturity)}
            sub={translateText(locale, "{years} years at {rate}, compounded quarterly", {
              years,
              rate: pct(rate),
            })}
          >
            <Row label="Total deposited" value={money(result.totalDeposit)} />
            <Row label="Total interest" value={money(result.totalInterest)} accent />
            <Row
              label="Interest as % of deposit"
              value={`${result.totalDeposit > 0 ? ((result.totalInterest / result.totalDeposit) * 100).toFixed(1) : "0.0"}%`}
            />
            <Row label="Tax on withdrawal" value={translateText(locale, "Nil (EEE)")} />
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
              "SSY interest is compounded quarterly and credited at the end of each financial year. Deposit is allowed for {depositYears} years from opening; the account matures after {maturityYears} years, or earlier on the girl child's marriage after she turns 18. Interest, maturity and the 80C deduction are all tax-free.",
              { depositYears: settings.ssyDepositYears, maturityYears: settings.ssyMaturityYears }
            )}
          </InlineNote>
        </div>
      </div>

      <ScheduleTable
        title="Year-wise SSY balance"
        columns={["Year", "Deposit", "Interest", "Closing balance"]}
        rows={rows}
      />
    </div>
  );
}
