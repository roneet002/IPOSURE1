"use client";

import { useMemo, useState } from "react";
import type { CalcSettings } from "@/lib/types";
import { compact, epf, money, pct } from "@/lib/calc";
import { useI18n } from "@/components/I18nProvider";
import { translateText } from "@/lib/i18n/dictionaries";
import { DONUT_COLORS, Donut, InlineNote, Panel, Row, ScheduleTable, SliderField } from "./calcUi";

export default function EpfCalculator({ settings }: { settings: CalcSettings }) {
  const { locale } = useI18n();
  const [basic, setBasic] = useState(50000);
  const [currentAge, setCurrentAge] = useState(30);
  const [retirementAge, setRetirementAge] = useState(60);
  const [serviceYears, setServiceYears] = useState(5);
  const [currentBalance, setCurrentBalance] = useState(500000);
  const [rate, setRate] = useState(settings.epfRate);

  const result = useMemo(
    () =>
      epf({
        monthlyBasic: basic,
        currentAge,
        retirementAge,
        serviceYearsSoFar: serviceYears,
        currentBalance,
        annualRatePct: rate,
        epsWageCeiling: settings.epsWageCeiling,
      }),
    [basic, currentAge, retirementAge, serviceYears, currentBalance, rate, settings.epsWageCeiling]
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
          <SliderField
            label="Monthly basic salary + DA (₹)"
            value={basic}
            onChange={setBasic}
            min={1000}
            max={500000}
            step={500}
            hint="EPF is 12% of basic + dearness allowance on both sides."
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <SliderField label="Your current age" value={currentAge} onChange={setCurrentAge} min={18} max={65} step={1} />
            <SliderField
              label="Retirement age"
              value={retirementAge}
              onChange={setRetirementAge}
              min={Math.max(35, currentAge + 1)}
              max={70}
              step={1}
            />
          </div>
          <SliderField
            label="Years of service already completed"
            value={serviceYears}
            onChange={setServiceYears}
            min={0}
            max={40}
            step={1}
            hint="Used for the EPS pension estimate."
          />
          <SliderField
            label="Current EPF balance (₹)"
            value={currentBalance}
            onChange={setCurrentBalance}
            min={0}
            max={20000000}
            step={10000}
            hint="From your EPFO passbook or Umang app."
          />
          <SliderField
            label="Expected EPF interest rate (% per year)"
            value={rate}
            onChange={setRate}
            min={1}
            max={12}
            step={0.05}
            hint={translateText(locale, "EPFO declared {rate} recently; the rate is announced every year.", {
              rate: pct(settings.epfRate),
            })}
          />
        </div>

        <div>
          <Panel
            label="EPF corpus at retirement"
            value={money(result.corpusAtRetirement)}
            sub={translateText(locale, "{years} more years of contribution at {rate}", {
              years: Math.max(0, retirementAge - currentAge),
              rate: pct(rate),
            })}
          >
            <Row label="Your contributions" value={money(result.employeeContribution)} />
            <Row label="Employer → EPF" value={money(result.employerToEpf)} />
            <Row label="Employer → EPS (pension)" value={money(result.employerToEps)} />
            <Row label="Current balance carried forward" value={money(result.currentBalance)} />
            <Row label="Interest earned" value={money(result.interestEarned)} accent />
            <Row label="Estimated monthly pension" value={money(result.monthlyPension)} accent />
          </Panel>
          <Donut
            parts={[
              { label: "Your share", value: result.employeeContribution, color: DONUT_COLORS.base },
              { label: "Employer share", value: result.employerToEpf, color: DONUT_COLORS.extra },
              { label: "Interest", value: Math.max(0, result.interestEarned), color: DONUT_COLORS.accent },
            ]}
            centerValue={compact(result.corpusAtRetirement)}
            centerLabel="corpus"
          />
          <InlineNote>
            {translateText(
              locale,
              "Of the employer's 12%, 8.33% goes to the pension scheme (EPS) on wages up to {ceiling} and the rest to your EPF. Pension is pensionable salary × total service years ÷ 70. The employer also pays an admin charge of about {rate}, which is not part of your balance.",
              { ceiling: money(settings.epsWageCeiling), rate: pct(settings.epfAdminChargePct) }
            )}
          </InlineNote>
        </div>
      </div>

      <ScheduleTable
        title="Year-wise EPF balance"
        columns={["Year", "Contribution credited", "Interest", "Closing balance"]}
        rows={rows}
      />
    </div>
  );
}
