import type { CalcSettings, TaxSlab } from "./types";

/**
 * Pure calculator maths.
 *
 * Everything here runs in the browser (the components are client components) or on our
 * server — no third-party API is ever called, so a blocked upstream can never break a
 * calculator. Rates that change with government notifications live in `CalcSettings`,
 * editable from Admin → Calculator settings.
 */

const inr0 = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
const inr2 = new Intl.NumberFormat("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function money(value: number, decimals = 0): string {
  if (!Number.isFinite(value)) return "—";
  return `₹${decimals > 0 ? inr2.format(value) : inr0.format(Math.round(value))}`;
}

/** ₹1,24,00,000 reads badly in a card; this is the Indian short form. */
export function compact(value: number): string {
  if (!Number.isFinite(value)) return "—";
  const abs = Math.abs(value);
  const sign = value < 0 ? "-" : "";
  if (abs >= 1e7) return `${sign}₹${inr2.format(abs / 1e7)} Cr`;
  if (abs >= 1e5) return `${sign}₹${inr2.format(abs / 1e5)} L`;
  if (abs >= 1e3) return `${sign}₹${inr2.format(abs / 1e3)} K`;
  return `${sign}₹${inr0.format(Math.round(abs))}`;
}

export function pct(value: number, decimals = 2): string {
  return Number.isFinite(value) ? `${value.toFixed(decimals)}%` : "—";
}

export function safeNumber(value: number, fallback = 0): number {
  return Number.isFinite(value) ? value : fallback;
}

// -------------------------------------------------------------------------- Loans

/** Reducing-balance EMI. `annualRatePct` is a percentage, `months` the instalment count. */
export function emi(principal: number, annualRatePct: number, months: number): number {
  const p = Math.max(0, safeNumber(principal));
  const n = Math.max(1, Math.round(safeNumber(months)));
  const r = Math.max(0, safeNumber(annualRatePct)) / 1200;
  if (r === 0) return p / n;
  const factor = Math.pow(1 + r, n);
  return (p * r * factor) / (factor - 1);
}

export interface ScheduleRow {
  year: number;
  opening: number;
  interest: number;
  principal: number;
  extra: number;
  closing: number;
}

export interface LoanResult {
  emi: number;
  totalInterest: number;
  totalPayment: number;
  /** The part of the principal repaid ahead of schedule — already counted inside `totalPayment`. */
  partPaidTotal: number;
  monthsTaken: number;
  yearsSaved: number;
  interestSaved: number;
  negativeAmortisation: boolean;
  schedule: ScheduleRow[];
}

/**
 * Month-by-month amortisation, optionally with a part-payment every 12th month.
 * Returns the yearly schedule plus what the part-payments saved against a plain loan.
 */
export function amortise(
  principal: number,
  annualRatePct: number,
  months: number,
  extraPerYear = 0
): LoanResult {
  const p = Math.max(0, safeNumber(principal));
  const n = Math.max(1, Math.round(safeNumber(months)));
  const r = Math.max(0, safeNumber(annualRatePct)) / 1200;
  const payment = emi(p, annualRatePct, n);
  const extra = Math.max(0, safeNumber(extraPerYear));

  const simulate = (extraAmount: number) => {
    let balance = p;
    let month = 0;
    let interestTotal = 0;
    let extraTotal = 0;
    let stuck = false;
    const schedule: ScheduleRow[] = [];
    let yearOpening = p;
    let yearInterest = 0;
    let yearExtra = 0;

    while (balance > 0.5 && month < n * 3) {
      const interest = balance * r;
      if (payment <= interest) {
        // The EMI does not even cover the interest, so the loan never repays.
        stuck = true;
        break;
      }
      balance -= Math.min(payment - interest, balance);
      month += 1;
      interestTotal += interest;
      yearInterest += interest;
      if (extraAmount > 0 && month % 12 === 0 && balance > 0.5) {
        const part = Math.min(extraAmount, balance);
        balance -= part;
        extraTotal += part;
        yearExtra += part;
      }
      if (month % 12 === 0 || balance <= 0.5) {
        schedule.push({
          year: Math.ceil(month / 12),
          opening: yearOpening,
          interest: yearInterest,
          principal: Math.max(0, yearOpening - balance - yearExtra),
          extra: yearExtra,
          closing: Math.max(0, balance),
        });
        yearOpening = Math.max(0, balance);
        yearInterest = 0;
        yearExtra = 0;
      }
    }

    return { schedule, interestTotal, extraTotal, monthsTaken: month, stuck };
  };

  const withExtra = simulate(extra);
  const plain = extra > 0 ? simulate(0) : withExtra;
  const savesInterest =
    Number.isFinite(plain.interestTotal) && Number.isFinite(withExtra.interestTotal)
      ? Math.max(0, plain.interestTotal - withExtra.interestTotal)
      : 0;

  return {
    emi: payment,
    totalInterest: withExtra.interestTotal,
    // Every rupee of principal is repaid exactly once — some inside the EMIs, the rest as
    // part-payment — so the cash out of the borrower's pocket is principal plus interest.
    // Adding `extraTotal` on top counted the prepayments twice.
    totalPayment: p + withExtra.interestTotal,
    partPaidTotal: withExtra.extraTotal,
    monthsTaken: withExtra.monthsTaken,
    yearsSaved: withExtra.stuck || plain.stuck ? 0 : Math.max(0, (plain.monthsTaken - withExtra.monthsTaken) / 12),
    interestSaved: savesInterest,
    negativeAmortisation: withExtra.stuck,
    schedule: withExtra.schedule,
  };
}

// ------------------------------------------------------- Deposits and withdrawals

/** Compound interest for a fixed deposit; `timesPerYear` is 4 for the usual quarterly FD. */
export function fdMaturity(input: {
  principal: number;
  annualRatePct: number;
  months: number;
  timesPerYear: number;
  cumulative: boolean;
  tdsPct?: number;
  tdsThreshold?: number;
}) {
  const p = Math.max(0, safeNumber(input.principal));
  const r = Math.max(0, safeNumber(input.annualRatePct)) / 100;
  const k = Math.max(1, Math.round(safeNumber(input.timesPerYear, 4)));
  const years = Math.max(0, safeNumber(input.months)) / 12;

  let interest: number;
  let maturity: number;
  let periodicPayout = 0;
  if (input.cumulative) {
    maturity = p * Math.pow(1 + r / k, k * years);
    interest = maturity - p;
  } else {
    periodicPayout = (p * r) / k;
    interest = periodicPayout * k * years;
    maturity = p;
  }

  // Section 194A: once a year's interest crosses the threshold the bank deducts TDS on
  // that year's whole interest, not just on the part above the threshold.
  const tdsRate = Math.max(0, safeNumber(input.tdsPct ?? 0)) / 100;
  const threshold = Math.max(0, safeNumber(input.tdsThreshold ?? 0));
  let tds = 0;
  if (tdsRate > 0) {
    if (input.cumulative) {
      let previous = p;
      for (let year = 1; year <= Math.ceil(years); year += 1) {
        const at = Math.min(year, years);
        const value = p * Math.pow(1 + r / k, k * at);
        const accrual = value - previous;
        previous = value;
        if (accrual > threshold) tds += accrual * tdsRate;
        if (at >= years) break;
      }
    } else if (periodicPayout * k > threshold) {
      tds = interest * tdsRate;
    }
  }

  return { maturity, interest, periodicPayout, tds, netInterest: interest - tds, years };
}

/** Recurring deposit — Indian RDs compound quarterly, so each instalment has its own term. */
export function rdMaturity(monthlyDeposit: number, annualRatePct: number, months: number) {
  const d = Math.max(0, safeNumber(monthlyDeposit));
  const n = Math.max(1, Math.round(safeNumber(months)));
  const r = Math.max(0, safeNumber(annualRatePct)) / 100;
  const i = Math.pow(1 + r / 4, 1 / 3) - 1;
  const maturity = i === 0 ? d * n : d * ((Math.pow(1 + i, n) - 1) / i) * (1 + i);
  const deposited = d * n;
  return { maturity, deposited, interest: maturity - deposited, monthlyRate: i };
}

export interface SwpResult {
  closingBalance: number;
  totalWithdrawn: number;
  interestEarned: number;
  depletedInMonth: number | null;
  monthlyGain: number;
  rows: { month: number; opening: number; withdrawn: number; closing: number }[];
}

/** Systematic withdrawal plan: corpus grows at `annualRatePct`, a fixed amount leaves monthly. */
export function swp(input: {
  corpus: number;
  monthlyWithdrawal: number;
  annualRatePct: number;
  months: number;
}): SwpResult {
  const i = Math.max(0, safeNumber(input.annualRatePct)) / 1200;
  const w = Math.max(0, safeNumber(input.monthlyWithdrawal));
  const n = Math.max(1, Math.round(safeNumber(input.months)));
  const corpus = Math.max(0, safeNumber(input.corpus));
  let balance = corpus;
  let withdrawn = 0;
  let depletedInMonth: number | null = null;
  const rows: SwpResult["rows"] = [];

  for (let month = 1; month <= n && balance > 0; month += 1) {
    const opening = balance;
    balance *= 1 + i;
    const payout = Math.min(w, balance);
    balance = Math.max(0, balance - payout);
    withdrawn += payout;
    const empty = balance <= 0.5;
    if (empty && depletedInMonth === null) depletedInMonth = month;
    if (month % 12 === 0 || month === n || empty) {
      rows.push({ month, opening, withdrawn: payout, closing: balance });
    }
  }

  return {
    closingBalance: balance,
    totalWithdrawn: withdrawn,
    interestEarned: withdrawn + balance - corpus,
    depletedInMonth,
    monthlyGain: corpus * i,
    rows,
  };
}

export interface YearRow {
  year: number;
  deposit: number;
  interest: number;
  closing: number;
}

/**
 * Yearly-deposit schemes that compound at a fixed rate: SSY (quarterly) and PPF (annual).
 * The last row is the maturity value.
 */
export function yearlyScheme(input: {
  yearlyDeposit: number;
  annualRatePct: number;
  years: number;
  depositYears: number;
  compoundsPerYear: number;
  openingBalance?: number;
}): { maturity: number; totalDeposit: number; totalInterest: number; rows: YearRow[] } {
  const d = Math.max(0, safeNumber(input.yearlyDeposit));
  const r = Math.max(0, safeNumber(input.annualRatePct)) / 100;
  const k = Math.max(1, Math.round(safeNumber(input.compoundsPerYear, 1)));
  const years = Math.max(1, Math.round(safeNumber(input.years)));
  const depositYears = Math.min(years, Math.max(1, Math.round(safeNumber(input.depositYears, years))));
  const growth = Math.pow(1 + r / k, k);

  let balance = Math.max(0, safeNumber(input.openingBalance ?? 0));
  let totalDeposit = 0;
  const rows: YearRow[] = [];
  for (let year = 1; year <= years; year += 1) {
    const deposit = year <= depositYears ? d : 0;
    const opening = balance;
    balance = (balance + deposit) * growth;
    totalDeposit += deposit;
    rows.push({ year, deposit, interest: balance - opening - deposit, closing: balance });
  }
  return { maturity: balance, totalDeposit, totalInterest: balance - totalDeposit, rows };
}

export interface EpfResult {
  corpusAtRetirement: number;
  employeeContribution: number;
  employerToEpf: number;
  employerToEps: number;
  interestEarned: number;
  monthlyPension: number;
  currentBalance: number;
  rows: YearRow[];
}

/**
 * EPF projection. Employee pays 12% of basic + DA; the employer's 12% splits into EPS
 * (8.33% on a wage ceiling) and the rest into EPF. Interest is credited once a year.
 */
export function epf(input: {
  monthlyBasic: number;
  currentAge: number;
  retirementAge: number;
  serviceYearsSoFar: number;
  currentBalance: number;
  annualRatePct: number;
  epsWageCeiling: number;
}): EpfResult {
  const basic = Math.max(0, safeNumber(input.monthlyBasic));
  const yearsLeft = Math.max(
    0,
    Math.round(safeNumber(input.retirementAge, 60) - safeNumber(input.currentAge, 30))
  );
  const rate = Math.max(0, safeNumber(input.annualRatePct)) / 100;
  const ceiling = Math.max(0, safeNumber(input.epsWageCeiling, 15000));

  const employeeMonthly = basic * 0.12;
  const employerMonthly = basic * 0.12;
  const epsMonthly = Math.min(basic, ceiling) * 0.0833;
  const epfEmployerMonthly = Math.max(0, employerMonthly - epsMonthly);
  const yearlyCredit = (employeeMonthly + epfEmployerMonthly) * 12;

  let balance = Math.max(0, safeNumber(input.currentBalance));
  const opening = balance;
  const rows: YearRow[] = [];
  for (let year = 1; year <= yearsLeft; year += 1) {
    const interest = balance * rate + yearlyCredit * (rate / 2);
    balance += yearlyCredit + interest;
    rows.push({ year, deposit: yearlyCredit, interest, closing: balance });
  }

  const serviceYears = Math.max(0, safeNumber(input.serviceYearsSoFar)) + yearsLeft;
  const pensionable = Math.min(basic, ceiling);
  return {
    corpusAtRetirement: balance,
    employeeContribution: employeeMonthly * 12 * yearsLeft,
    employerToEpf: epfEmployerMonthly * 12 * yearsLeft,
    employerToEps: epsMonthly * 12 * yearsLeft,
    interestEarned: balance - opening - yearlyCredit * yearsLeft,
    monthlyPension: serviceYears > 0 ? (pensionable * serviceYears) / 70 : 0,
    currentBalance: opening,
    rows,
  };
}

// ------------------------------------------------------------------------ GST

export interface GstResult {
  taxableValue: number;
  tax: number;
  total: number;
  cgst: number;
  sgst: number;
  igst: number;
}

export function gst(amount: number, ratePct: number, inclusive: boolean, interState: boolean): GstResult {
  const value = Math.max(0, safeNumber(amount));
  const rate = Math.max(0, safeNumber(ratePct)) / 100;
  const taxableValue = inclusive ? value / (1 + rate) : value;
  const tax = inclusive ? value - taxableValue : taxableValue * rate;
  const split = interState ? { cgst: 0, sgst: 0, igst: tax } : { cgst: tax / 2, sgst: tax / 2, igst: 0 };
  return { taxableValue, tax, total: taxableValue + tax, ...split };
}

// ------------------------------------------------------------------- Currency

/**
 * Every stored currency rate is rupees for one unit, so a conversion crosses that common
 * base: amount × (₹ per from) ÷ (₹ per to).
 */
export function convertCurrency(amount: number, fromInrPerUnit: number, toInrPerUnit: number): number {
  if (!(fromInrPerUnit > 0) || !(toInrPerUnit > 0)) return 0;
  return (Math.max(0, safeNumber(amount)) * fromInrPerUnit) / toInrPerUnit;
}

// ------------------------------------------------------------------- Income tax

export interface TaxInput {
  salary: number;
  businessIncome: number;
  otherIncome: number;
  housePropertyIncome: number;
  isSalaried: boolean;
  deduction80C: number;
  deduction80CCD1B: number;
  deduction80D: number;
  hraExempt: number;
  homeLoanInterest: number;
  otherDeductions: number;
}

export interface TaxBreakdown {
  label: string;
  amount: number;
}

export interface RegimeResult {
  name: "New regime" | "Old regime";
  grossTotal: number;
  deductions: TaxBreakdown[];
  totalDeductions: number;
  taxableIncome: number;
  slabTax: number;
  slabRows: TaxBreakdown[];
  surcharge: number;
  rebate: number;
  cess: number;
  totalTax: number;
  effectiveRate: number;
  takeHome: number;
}

/** Slab upper limits use 0 for "no limit" so the settings object stays JSON-serialisable. */
function isUnlimited(slab: TaxSlab): boolean {
  return !(slab.upto > 0);
}

function slabTaxRows(income: number, slabs: TaxSlab[]): { rows: TaxBreakdown[]; tax: number } {
  const rows: TaxBreakdown[] = [];
  let tax = 0;
  let previous = 0;
  for (const slab of slabs) {
    const unlimited = isUnlimited(slab);
    if (!unlimited && income <= previous) break;
    const upper = unlimited ? income : Math.min(income, slab.upto);
    const width = Math.max(0, upper - previous);
    const amount = (width * slab.rate) / 100;
    if (width > 0) {
      rows.push({
        label: unlimited
          ? `Above ₹${inr0.format(previous)} @ ${slab.rate}%`
          : `₹${inr0.format(previous)} – ₹${inr0.format(slab.upto)} @ ${slab.rate}%`,
        amount,
      });
      tax += amount;
    }
    previous = upper;
  }
  return { rows, tax };
}

/**
 * Surcharge is a percentage of the slab tax, chosen by total income. Slabs arrive sorted
 * ascending; the "no limit" row means "above the previous threshold", which is how the
 * top surcharge bracket is written.
 */
function surchargeFor(income: number, tax: number, slabs: TaxSlab[], capPct: number): number {
  let rate = 0;
  let lastThreshold = 0;
  for (const slab of slabs) {
    const threshold = isUnlimited(slab) ? lastThreshold : slab.upto;
    if (income > threshold) rate = slab.rate;
    lastThreshold = Math.max(lastThreshold, threshold);
  }
  const capped = capPct > 0 ? Math.min(rate, capPct) : rate;
  return (tax * capped) / 100;
}

/** Full income-tax computation for one regime, including surcharge, rebate and cess. */
export function computeRegime(input: TaxInput, settings: CalcSettings, regime: "new" | "old"): RegimeResult {
  const isNew = regime === "new";
  const grossTotal =
    Math.max(0, safeNumber(input.salary)) +
    Math.max(0, safeNumber(input.businessIncome)) +
    Math.max(0, safeNumber(input.otherIncome)) +
    Math.max(0, safeNumber(input.housePropertyIncome));

  const deductions: TaxBreakdown[] = [];
  if (input.isSalaried) {
    const std = isNew ? settings.newStdDeduction : settings.oldStdDeduction;
    if (std > 0) deductions.push({ label: "Standard deduction", amount: std });
  }
  if (!isNew) {
    const cap80C = Math.min(Math.max(0, safeNumber(input.deduction80C)), settings.deduction80C);
    if (cap80C > 0) deductions.push({ label: "Section 80C (PPF, EPF, ELSS, LIC…)", amount: cap80C });
    const ccd = Math.min(Math.max(0, safeNumber(input.deduction80CCD1B)), settings.deduction80CCD1B);
    if (ccd > 0) deductions.push({ label: "Section 80CCD(1B) — NPS", amount: ccd });
    const d80 = Math.min(Math.max(0, safeNumber(input.deduction80D)), settings.deduction80D);
    if (d80 > 0) deductions.push({ label: "Section 80D — health insurance", amount: d80 });
    const hra = Math.max(0, safeNumber(input.hraExempt));
    if (hra > 0) deductions.push({ label: "HRA exemption", amount: hra });
    const interest = Math.min(Math.max(0, safeNumber(input.homeLoanInterest)), 200000);
    if (interest > 0) deductions.push({ label: "Home loan interest (section 24b)", amount: interest });
    const other = Math.max(0, safeNumber(input.otherDeductions));
    if (other > 0) deductions.push({ label: "Other deductions", amount: other });
  }

  const totalDeductions = deductions.reduce((sum, row) => sum + row.amount, 0);
  const taxableIncome = Math.max(0, grossTotal - totalDeductions);

  const slabs = isNew ? settings.newSlabs : settings.oldSlabs;
  const { rows: slabRows, tax } = slabTaxRows(taxableIncome, slabs);

  const surchargeSlabs = isNew ? settings.newSurcharge : settings.oldSurcharge;
  const capPct = isNew ? settings.newSurchargeCapPct : 0;
  const surcharge = surchargeFor(taxableIncome, tax, surchargeSlabs, capPct);

  const rebateLimit = isNew ? settings.newRebateIncomeLimit : settings.oldRebateIncomeLimit;
  const rebateMax = isNew ? settings.newRebateMax : settings.oldRebateMax;
  const rebate = taxableIncome <= rebateLimit ? Math.min(tax, rebateMax) : 0;

  const cess = ((tax + surcharge - rebate) * Math.max(0, settings.cessPct)) / 100;
  const totalTax = Math.max(0, tax + surcharge - rebate + cess);

  return {
    name: isNew ? "New regime" : "Old regime",
    grossTotal,
    deductions,
    totalDeductions,
    taxableIncome,
    slabTax: tax,
    slabRows,
    surcharge,
    rebate,
    cess,
    totalTax,
    effectiveRate: grossTotal > 0 ? (totalTax / grossTotal) * 100 : 0,
    takeHome: grossTotal - totalTax,
  };
}

// ------------------------------------------------------------------------- XIRR

export interface CashFlow {
  date: string;
  amount: number;
}

function daysBetween(from: Date, to: Date): number {
  return (to.getTime() - from.getTime()) / 86400000;
}

/**
 * Annualised return of irregular cash flows. Outflows are negative, inflows positive.
 * Newton-Raphson first, bisection as the fallback when the derivative misbehaves.
 */
export function xirr(flows: CashFlow[]): number | null {
  const usable = flows
    .map((flow) => ({ date: new Date(flow.date), amount: safeNumber(flow.amount) }))
    .filter((flow) => !Number.isNaN(flow.date.getTime()) && flow.amount !== 0);
  if (usable.length < 2) return null;
  if (!usable.some((flow) => flow.amount < 0) || !usable.some((flow) => flow.amount > 0)) return null;

  const start = usable.reduce((min, flow) => (flow.date < min ? flow.date : min), usable[0].date);
  const years = usable.map((flow) => daysBetween(start, flow.date) / 365);

  const npv = (rate: number) =>
    usable.reduce((sum, flow, index) => sum + flow.amount / Math.pow(1 + rate, years[index]), 0);
  const derivative = (rate: number) =>
    usable.reduce(
      (sum, flow, index) => sum - (years[index] * flow.amount) / Math.pow(1 + rate, years[index] + 1),
      0
    );

  let rate = 0.1;
  for (let i = 0; i < 100; i += 1) {
    const value = npv(rate);
    const slope = derivative(rate);
    if (!Number.isFinite(value) || !Number.isFinite(slope) || slope === 0) break;
    const next = rate - value / slope;
    if (!Number.isFinite(next) || next <= -0.9999) break;
    if (Math.abs(next - rate) < 1e-9) return next * 100;
    rate = next;
  }

  let low = -0.9999;
  let high = 10;
  if (npv(low) * npv(high) > 0) return null;
  for (let i = 0; i < 200; i += 1) {
    const mid = (low + high) / 2;
    const value = npv(mid);
    if (Math.abs(value) < 1e-6) return mid * 100;
    if (npv(low) * value < 0) high = mid;
    else low = mid;
  }
  return ((low + high) / 2) * 100;
}
