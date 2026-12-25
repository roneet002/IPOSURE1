"use client";

import { useMemo, useState } from "react";
import { compact, fdMaturity, money, pct } from "@/lib/calc";
import { useI18n } from "@/components/I18nProvider";
import { translateText } from "@/lib/i18n/dictionaries";
import { DONUT_COLORS, Donut, InlineNote, Panel, Row, ScheduleTable, Segmented, SelectField, SliderField } from "./calcUi";

type Payout = "cumulative" | "non-cumulative";
type TenureUnit = "years" | "months";

const FREQUENCIES = [
  { value: "4", label: "Quarterly (usual in India)" },
  { value: "2", label: "Half-yearly" },
  { value: "1", label: "Yearly" },
  { value: "12", label: "Monthly" },
];

export default function FdCalculator() {
  const { locale } = useI18n();
  const [principal, setPrincipal] = useState(100000);
  const [rate, setRate] = useState(7);
  const [tenure, setTenure] = useState(5);
  const [unit, setUnit] = useState<TenureUnit>("years");
  const [timesPerYear, setTimesPerYear] = useState("4");
  const [payout, setPayout] = useState<Payout>("cumulative");
  const [tds, setTds] = useState(10);
  const [threshold, setThreshold] = useState(40000);

  const months = unit === "years" ? Math.round(Math.max(0.1, tenure) * 12) : Math.max(1, Math.round(tenure));

  const result = useMemo(
    () =>
      fdMaturity({
        principal,
        annualRatePct: rate,
        months,
        timesPerYear: Number(timesPerYear),
        cumulative: payout === "cumulative",
        tdsPct: tds,
        tdsThreshold: threshold,
      }),
    [principal, rate, months, timesPerYear, payout, tds, threshold]
  );

  const rows = useMemo(() => {
    if (payout !== "cumulative") return [];
    const years = Math.max(1, Math.ceil(months / 12));
    return Array.from({ length: Math.min(years, 30) }, (_, index) => {
      const year = index + 1;
      const atYear = fdMaturity({
        principal,
        annualRatePct: rate,
        months: Math.min(months, year * 12),
        timesPerYear: Number(timesPerYear),
        cumulative: true,
      });
      return [
        translateText(locale, "Year {year}", { year }),
        compact(principal),
        compact(atYear.interest),
        compact(atYear.maturity),
      ];
    });
  }, [payout, months, principal, rate, timesPerYear, locale]);

  return (
    <div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <SliderField
            label="Deposit amount (₹)"
            value={principal}
            onChange={setPrincipal}
            min={1000}
            max={10000000}
            step={1000}
          />
          <SliderField
            label="Interest rate (% per year)"
            value={rate}
            onChange={setRate}
            min={1}
            max={12}
            step={0.05}
            hint="Most bank FDs pay 6.5%–7.75%; senior citizens get 0.5% extra."
          />
          <div>
            <Segmented<TenureUnit>
              ariaLabel="Tenure unit"
              value={unit}
              onChange={setUnit}
              options={[
                { value: "years", label: "Years" },
                { value: "months", label: "Months" },
              ]}
            />
            <div className="mt-3">
              <SliderField
                label={unit === "years" ? "Tenure (years)" : "Tenure (months)"}
                value={tenure}
                onChange={setTenure}
                min={unit === "years" ? 1 : 7}
                max={unit === "years" ? 20 : 240}
                step={unit === "years" ? 1 : 1}
              />
            </div>
          </div>
          <SelectField
            label="Compounding frequency"
            value={timesPerYear}
            onChange={setTimesPerYear}
            options={FREQUENCIES}
          />
          <div>
            <span className="text-sm font-medium text-gray-700">Interest payout</span>
            <div className="mt-1">
              <Segmented<Payout>
                ariaLabel="Interest payout"
                value={payout}
                onChange={setPayout}
                options={[
                  { value: "cumulative", label: "Cumulative (reinvested)" },
                  { value: "non-cumulative", label: "Non-cumulative (paid out)" },
                ]}
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <SliderField label="TDS rate (%)" value={tds} onChange={setTds} min={0} max={30} step={0.1} />
            <SliderField
              label="TDS-free interest limit (₹)"
              value={threshold}
              onChange={setThreshold}
              min={0}
              max={100000}
              step={1000}
              hint="₹40,000 for most depositors, ₹50,000 for senior citizens."
            />
          </div>
        </div>

        <div>
          <Panel
            label={payout === "cumulative" ? "Maturity value" : "Amount at maturity"}
            value={money(payout === "cumulative" ? result.maturity : result.maturity + result.interest)}
            sub={translateText(locale, "{amount} invested for {months} months at {rate}", {
              amount: money(principal),
              months,
              rate: pct(rate),
            })}
          >
            <Row label="Total interest earned" value={money(result.interest)} accent />
            {payout === "non-cumulative" ? (
              <Row
                label={
                  timesPerYear === "12"
                    ? "Payout every month"
                    : timesPerYear === "4"
                      ? "Payout every quarter"
                      : timesPerYear === "2"
                        ? "Payout every half-year"
                        : "Payout every year"
                }
                value={money(result.periodicPayout)}
              />
            ) : null}
            <Row label="TDS deducted" value={result.tds > 0 ? `- ${money(result.tds)}` : translateText(locale, "Nil")} />
            <Row label="Interest in hand after TDS" value={money(result.netInterest)} />
          </Panel>
          <Donut
            parts={[
              { label: "Deposit", value: principal, color: DONUT_COLORS.base },
              { label: "Interest", value: result.interest, color: DONUT_COLORS.accent },
            ]}
            centerValue={compact(result.maturity)}
            centerLabel="maturity"
          />
          {result.tds > 0 ? (
            <InlineNote>
              {translateText(
                locale,
                "TDS applies because the interest credited in a year crosses ₹{threshold}; the bank then deducts on that year's whole interest. Submit Form 15G/15H if your total income is below the taxable limit.",
                { threshold: threshold.toLocaleString("en-IN") }
              )}
            </InlineNote>
          ) : tds > 0 ? (
            <InlineNote>
              {translateText(
                locale,
                "No TDS here — the interest credited in any single year stays under ₹{threshold}, the section 194A limit.",
                { threshold: threshold.toLocaleString("en-IN") }
              )}
            </InlineNote>
          ) : null}
        </div>
      </div>

      <ScheduleTable
        title="Year-wise growth (cumulative FD)"
        columns={["Year", "Deposit", "Interest so far", "Value"]}
        rows={rows}
      />
    </div>
  );
}
