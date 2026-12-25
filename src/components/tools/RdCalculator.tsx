"use client";

import { useMemo, useState } from "react";
import { compact, money, pct, rdMaturity } from "@/lib/calc";
import { useI18n } from "@/components/I18nProvider";
import { translateText } from "@/lib/i18n/dictionaries";
import { DONUT_COLORS, Donut, InlineNote, Panel, Row, ScheduleTable, Segmented, SliderField } from "./calcUi";

type TenureUnit = "years" | "months";

export default function RdCalculator() {
  const { locale } = useI18n();
  const [deposit, setDeposit] = useState(5000);
  const [rate, setRate] = useState(6.75);
  const [tenure, setTenure] = useState(5);
  const [unit, setUnit] = useState<TenureUnit>("years");

  const months = unit === "years" ? Math.round(Math.max(0.5, tenure) * 12) : Math.max(1, Math.round(tenure));
  const result = useMemo(() => rdMaturity(deposit, rate, months), [deposit, rate, months]);

  const rows = useMemo(() => {
    const years = Math.min(Math.ceil(months / 12), 30);
    return Array.from({ length: years }, (_, index) => {
      const upto = Math.min(months, (index + 1) * 12);
      const at = rdMaturity(deposit, rate, upto);
      return [translateText(locale, "Year {year}", { year: index + 1 }), compact(at.deposited), compact(at.interest), compact(at.maturity)];
    });
  }, [deposit, rate, months, locale]);

  return (
    <div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <SliderField
            label="Monthly deposit (₹)"
            value={deposit}
            onChange={setDeposit}
            min={100}
            max={500000}
            step={100}
          />
          <SliderField
            label="Interest rate (% per year)"
            value={rate}
            onChange={setRate}
            min={1}
            max={12}
            step={0.05}
            hint="Indian RDs compound quarterly, which this calculator applies."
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
                min={1}
                max={unit === "years" ? 20 : 240}
                step={1}
              />
            </div>
          </div>
        </div>

        <div>
          <Panel
            label="Maturity value"
            value={money(result.maturity)}
            sub={translateText(locale, "{months} monthly instalments at {rate}", { months, rate: pct(rate) })}
          >
            <Row label="Total deposited" value={money(result.deposited)} />
            <Row label="Interest earned" value={money(result.interest)} accent />
            <Row
              label="Return on deposit"
              value={`${result.deposited > 0 ? ((result.interest / result.deposited) * 100).toFixed(2) : "0.00"}%`}
            />
            <Row label="Effective monthly rate" value={pct(result.monthlyRate * 100, 4)} />
          </Panel>
          <Donut
            parts={[
              { label: "Deposited", value: result.deposited, color: DONUT_COLORS.base },
              { label: "Interest", value: result.interest, color: DONUT_COLORS.accent },
            ]}
            centerValue={compact(result.maturity)}
            centerLabel="maturity"
          />
          <InlineNote>
            {translateText(
              locale,
              "Each instalment earns interest only for the time it stays with the bank, and every instalment is compounded quarterly at (1 + rate/4)^(1/3) − 1 per month."
            )}
          </InlineNote>
        </div>
      </div>

      <ScheduleTable
        title="Year-wise RD growth"
        columns={["Year", "Deposited", "Interest", "Value"]}
        rows={rows}
      />
    </div>
  );
}
