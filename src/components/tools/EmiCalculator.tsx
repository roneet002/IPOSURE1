"use client";

import { useMemo, useState } from "react";
import { amortise, compact, money } from "@/lib/calc";
import { useI18n } from "@/components/I18nProvider";
import { translateText } from "@/lib/i18n/dictionaries";
import { DONUT_COLORS, Donut, InlineNote, Panel, Row, ScheduleTable, Segmented, SliderField } from "./calcUi";

type TenureUnit = "years" | "months";

export default function EmiCalculator() {
  const { locale } = useI18n();
  const [amount, setAmount] = useState(1000000);
  const [rate, setRate] = useState(9);
  const [tenure, setTenure] = useState(10);
  const [unit, setUnit] = useState<TenureUnit>("years");

  const months = unit === "years" ? Math.round(Math.max(0.5, tenure) * 12) : Math.max(1, Math.round(tenure));
  const result = useMemo(() => amortise(amount, rate, months), [amount, rate, months]);

  const rows = result.schedule.map((row) => [
    translateText(locale, "Year {year}", { year: row.year }),
    compact(row.opening),
    compact(row.interest),
    compact(row.principal),
    compact(row.closing),
  ]);

  return (
    <div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <SliderField
            label="Loan amount (₹)"
            value={amount}
            onChange={setAmount}
            min={10000}
            max={100000000}
            step={10000}
          />
          <SliderField
            label="Interest rate (% per year)"
            value={rate}
            onChange={setRate}
            min={0.5}
            max={36}
            step={0.05}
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
                max={unit === "years" ? 30 : 360}
                step={1}
              />
            </div>
          </div>
        </div>

        <div>
          <Panel
            label="Monthly EMI"
            value={money(result.emi, 2)}
            sub={translateText(locale, "for {months} instalments", { months })}
          >
            <Row label="Principal" value={money(amount)} />
            <Row label="Total interest" value={money(result.totalInterest)} accent />
            <Row label="Total payment" value={money(result.totalPayment)} />
            <Row
              label="Interest as % of loan"
              value={`${amount > 0 ? ((result.totalInterest / amount) * 100).toFixed(1) : "0.0"}%`}
            />
          </Panel>
          <Donut
            parts={[
              { label: "Principal", value: amount, color: DONUT_COLORS.base },
              { label: "Interest", value: result.totalInterest, color: DONUT_COLORS.accent },
            ]}
            centerValue={compact(amount + result.totalInterest)}
            centerLabel="total payment"
          />
          {result.negativeAmortisation ? (
            <InlineNote>
              {translateText(
                locale,
                "This rate and tenure combination means the EMI is smaller than the monthly interest. The balance would grow instead of shrinking — increase the EMI or shorten the tenure."
              )}
            </InlineNote>
          ) : null}
        </div>
      </div>

      <ScheduleTable
        title="Year-wise payment schedule"
        columns={["Year", "Opening balance", "Interest paid", "Principal paid", "Closing balance"]}
        rows={rows}
      />
    </div>
  );
}
