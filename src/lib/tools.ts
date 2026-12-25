import type { ToolFaq } from "./types";
import { safeInternalPath } from "./safe-url";

export interface ToolDefinition {
  slug: string;
  name: string;
  short: string;
  description: string;
  intro: string;
  icon: string;
  category: string;
  /** Set when the tool lives on its own route instead of /tools/<slug>. */
  href?: string;
  faqs: ToolFaq[];
}

/** Grid order on /tools and on the home page — first appearance of each category wins. */
export const TOOL_CATEGORIES = [
  "Mutual funds & returns",
  "Loans & EMI",
  "Deposits & savings",
  "Government schemes",
  "Tax & GST",
  "Trading & markets",
] as const;

/** The home-page tools; each one also gets its own SEO page under /tools/<slug>. */
export const TOOLS: ToolDefinition[] = [
  {
    slug: "sip-calculator",
    name: "SIP & lumpsum calculator",
    short: "Project mutual fund corpus value",
    description:
      "Free SIP and lumpsum calculator for Indian mutual funds. Project the future value of a monthly SIP or a one-time investment over 5 to 20 years.",
    intro:
      "Enter a monthly amount (or a one-time amount), the number of years and the return you expect. The calculator compounds monthly for SIPs and yearly for a lumpsum, then shows invested amount, gains and absolute return.",
    icon: "📈",
    category: "Mutual funds & returns",
    faqs: [
      {
        question: "What return rate should I assume for an equity SIP?",
        answer:
          "Nifty 50 has delivered roughly 11-12% CAGR over long windows. Most planners use 12% for large-cap funds and 14% for mid- and small-cap funds, and 7-8% for debt funds.",
      },
      {
        question: "Is a SIP better than a lumpsum investment?",
        answer:
          "A SIP spreads your entry cost over time, which reduces the risk of investing everything just before a fall. A lumpsum usually wins on paper when markets rise steadily; a SIP wins when the market is volatile.",
      },
      {
        question: "Are the calculator results taxable?",
        answer:
          "Equity mutual funds held beyond 125 days are taxed as capital gains; debt funds and SIP gains are taxed per your slab and the holding period. The calculator is pre-tax.",
      },
    ],
  },
  {
    slug: "swp-calculator",
    name: "SWP calculator",
    short: "Monthly income from a mutual fund corpus",
    description:
      "See how long a mutual fund corpus lasts at a chosen monthly withdrawal and expected return. Free SWP calculator with a year-wise balance schedule.",
    intro:
      "Enter your corpus, the amount you want to withdraw every month and the return you expect. The calculator grows the balance monthly, deducts the withdrawal and shows the closing corpus, total income drawn and whether the money will run out.",
    icon: "💸",
    category: "Mutual funds & returns",
    faqs: [
      {
        question: "What is a safe SWP withdrawal rate?",
        answer:
          "A withdrawal at or below what the corpus earns keeps the balance intact. On a debt or hybrid portfolio returning 7-8%, that is roughly ₹5,800-₹6,600 a month per ₹10 lakh invested.",
      },
      {
        question: "Is SWP income taxed?",
        answer:
          "Each withdrawal is part principal and part gain. Only the gain portion is taxed as capital gains, so an SWP is usually more tax-efficient than taking a dividend or a lumpsum.",
      },
    ],
  },
  {
    slug: "xirr-calculator",
    name: "XIRR calculator",
    short: "True annualised return of irregular cash flows",
    description:
      "Free XIRR calculator for SIPs, staggered purchases and part withdrawals. Enter each dated cash flow to get the true annualised return and net gain.",
    intro:
      "List each cash flow with its date — investments as negative numbers, redemptions and the current value as positive numbers. The calculator solves for the rate that makes the net present value zero.",
    icon: "📊",
    category: "Mutual funds & returns",
    faqs: [
      {
        question: "What is the difference between XIRR and CAGR?",
        answer:
          "CAGR assumes one lumpsum invested for one fixed period. XIRR gives every cash flow its own holding period, so it is the correct figure for a SIP or any portfolio where money moved in or out.",
      },
      {
        question: "How do I value a portfolio that is still running?",
        answer:
          "Add one final cash flow dated today with the current market value as a positive number. That closes the calculation exactly the way a mutual fund statement does.",
      },
    ],
  },
  {
    slug: "loan-calculator",
    name: "Loan calculator — personal & home",
    short: "EMI, interest and part-payment savings",
    description:
      "Work out the EMI, total interest and year-wise amortisation on a home or personal loan, plus how much a yearly part-payment saves.",
    intro:
      "Pick the loan type, then enter the amount, interest rate and tenure. Add an optional part-payment every year to see how many years come off the loan and how much interest you avoid.",
    icon: "🏦",
    category: "Loans & EMI",
    faqs: [
      {
        question: "How is an EMI calculated?",
        answer:
          "EMIs use the reducing-balance formula E = P × r × (1+r)^n ÷ ((1+r)^n − 1), where r is the monthly interest rate and n the number of instalments. Interest each month is charged only on the outstanding balance.",
      },
      {
        question: "Does a part-payment really help?",
        answer:
          "Yes — every rupee prepaid removes future interest on it. One extra EMI a year on a 20-year home loan typically cuts three to four years off the tenure.",
      },
    ],
  },
  {
    slug: "emi-calculator",
    name: "EMI calculator",
    short: "Monthly instalment for any loan",
    description:
      "Free EMI calculator for home, car, personal and education loans in India. Enter amount, rate and tenure for the instalment and interest split.",
    intro:
      "Enter the loan amount, the annual interest rate and the tenure. The calculator returns the exact monthly instalment, the interest component, the total amount you will pay and a year-by-year amortisation table.",
    icon: "🧾",
    category: "Loans & EMI",
    faqs: [
      {
        question: "Does the EMI change when the repo rate changes?",
        answer:
          "On a floating-rate loan the lender either resets the EMI or stretches the tenure when rates move. On a fixed-rate loan the EMI stays the same for the agreed period.",
      },
      {
        question: "Why is my early interest so high?",
        answer:
          "Interest is charged on the outstanding balance, which is largest at the start. In year one of a long home loan most of each EMI is interest; the split reverses towards the end.",
      },
    ],
  },
  {
    slug: "fd-calculator",
    name: "FD calculator",
    short: "Fixed deposit maturity with TDS",
    description:
      "Fixed deposit calculator for Indian banks and NBFCs with quarterly compounding, cumulative or non-cumulative payout, and year-wise TDS.",
    intro:
      "Enter the deposit amount, the interest rate and the tenure, then choose the compounding frequency and whether interest is reinvested or paid out. TDS is worked out year by year on the interest credited in that year.",
    icon: "🏦",
    category: "Deposits & savings",
    faqs: [
      {
        question: "How often is FD interest compounded in India?",
        answer:
          "Most banks compound quarterly, which is what this calculator assumes. You can also switch it to monthly, half-yearly or yearly compounding to match your bank's terms.",
      },
      {
        question: "When is TDS deducted on an FD?",
        answer:
          "Banks deduct 10% TDS once your interest from that bank crosses ₹40,000 in a financial year (₹50,000 for senior citizens), or 20% if your PAN is not linked. Form 15G/15H stops the deduction when your income is below the taxable limit.",
      },
    ],
  },
  {
    slug: "rd-calculator",
    name: "RD calculator",
    short: "Recurring deposit maturity value",
    description:
      "Recurring deposit calculator using Indian quarterly compounding. Get the maturity value, total interest and a year-wise growth table.",
    intro:
      "Enter the monthly deposit, the interest rate and the tenure. Each instalment is compounded quarterly for the time it stays with the bank, and the calculator totals them into a single maturity value.",
    icon: "🪙",
    category: "Deposits & savings",
    faqs: [
      {
        question: "How is RD interest calculated?",
        answer:
          "Each monthly instalment earns interest from the day it is deposited, compounded quarterly at (1 + rate/4)^(1/3) − 1 per month. The maturity value is the sum of every instalment plus its own interest.",
      },
      {
        question: "Is an RD better than a SIP?",
        answer:
          "An RD gives a guaranteed, insured return, so it suits money you cannot afford to lose. A SIP is market-linked and has historically returned more over long horizons, but with volatility.",
      },
    ],
  },
  {
    slug: "ppf-calculator",
    name: "PPF calculator",
    short: "15-year Public Provident Fund maturity",
    description:
      "Project your Public Provident Fund maturity over 15, 20 or 25 years at the current rate, with the ₹1.5 lakh yearly limit and 80C relief.",
    intro:
      "Enter your yearly or monthly deposit, the PPF interest rate and the tenure. Interest is credited every 31 March, so the calculator compounds once a year and shows the full year-wise balance.",
    icon: "🏛️",
    category: "Government schemes",
    faqs: [
      {
        question: "What are the PPF deposit limits?",
        answer:
          "You can deposit between ₹500 and ₹1,50,000 in a financial year, in as many instalments as you like. The full ₹1.5 lakh qualifies for the section 80C deduction in the old tax regime.",
      },
      {
        question: "Is PPF interest taxable?",
        answer:
          "No. PPF is EEE — the deposit, the interest and the maturity amount are all tax-free, which makes it one of the few completely exempt long-term instruments in India.",
      },
      {
        question: "Can I extend a PPF account?",
        answer:
          "Yes, after the 15-year lock-in the account extends in blocks of five years, with or without further deposits.",
      },
    ],
  },
  {
    slug: "sukanya-samriddhi-calculator",
    name: "Sukanya Samriddhi Yojana calculator",
    short: "SSY maturity for a girl child",
    description:
      "Free Sukanya Samriddhi Yojana calculator. Project SSY maturity at 21 years with quarterly compounding and the ₹1.5 lakh yearly deposit cap.",
    intro:
      "Enter the yearly or monthly deposit and the current SSY interest rate. Deposits run for 15 years from opening and the account matures at 21 years, with interest compounded quarterly.",
    icon: "👧",
    category: "Government schemes",
    faqs: [
      {
        question: "What are the SSY deposit limits?",
        answer:
          "Between ₹250 and ₹1,50,000 per financial year, for 15 years from the date the account opens. Missing a year costs a ₹50 penalty to revive the account.",
      },
      {
        question: "When can the SSY account be closed early?",
        answer:
          "On the girl child's marriage after she turns 18, or on her death. Partial withdrawal of up to 50% of the balance is allowed for higher education once she is 18 or in class 10.",
      },
      {
        question: "Is SSY interest taxed?",
        answer:
          "No. SSY is fully exempt — deposit, interest and maturity are all tax-free, and the deposit also counts towards section 80C in the old regime.",
      },
    ],
  },
  {
    slug: "epf-calculator",
    name: "EPF calculator",
    short: "Retirement corpus and EPS pension",
    description:
      "Project your EPF retirement corpus from basic salary, current balance and the EPFO interest rate, plus the estimated monthly EPS pension.",
    intro:
      "Enter your monthly basic salary plus DA, your age, the balance in your EPF account today and the expected interest rate. The calculator splits the employer's 12% between EPF and EPS and projects the corpus to retirement.",
    icon: "💼",
    category: "Government schemes",
    faqs: [
      {
        question: "How is the EPF contribution split?",
        answer:
          "You contribute 12% of basic plus DA. Your employer also pays 12%, of which 8.33% on wages up to ₹15,000 goes to the EPS pension fund and the rest to your EPF account.",
      },
      {
        question: "How is the EPS pension calculated?",
        answer:
          "Monthly pension equals pensionable salary multiplied by pensionable service years, divided by 70. Pensionable salary is capped at ₹15,000, so the pension tops out around ₹2,125 a month at 10 years of service.",
      },
      {
        question: "Is EPF withdrawal taxable?",
        answer:
          "Your own contribution and its interest are tax-free. For employees whose employer contribution exceeds ₹2.5 lakh a year, interest on the excess is taxable from FY 2021-22 onwards.",
      },
    ],
  },
  {
    slug: "income-tax-calculator",
    name: "Income tax calculator",
    short: "New regime vs old regime comparison",
    description:
      "Compare new and old regime tax on salary, business and other income, with 80C and 80D deductions, rebate, surcharge and 4% cess.",
    intro:
      "Enter your income heads and deductions. The calculator works out tax under both regimes side by side, including the section 87A rebate, surcharge and 4% cess, and tells you which one is cheaper.",
    icon: "🧮",
    category: "Tax & GST",
    faqs: [
      {
        question: "Which tax regime should I choose?",
        answer:
          "The new regime is usually cheaper up to about ₹17-20 lakh of income unless you use the full ₹1.5 lakh 80C, NPS, health insurance and HRA exemptions. Fill both columns here and compare the final number.",
      },
      {
        question: "What is the section 87A rebate?",
        answer:
          "Under the new regime, taxable income up to ₹12 lakh attracts a rebate of up to ₹60,000, which can make the tax nil. The old regime gives a rebate of up to ₹12,500 on income up to ₹5 lakh.",
      },
      {
        question: "Does this calculator include TDS?",
        answer:
          "No. It computes the tax liability for the year. Subtract the TDS already deducted in your Form 26AS to see the refund due or the balance payable.",
      },
    ],
  },
  {
    slug: "gst-calculator",
    name: "GST calculator",
    short: "GST inclusive and exclusive, with CGST/SGST split",
    description:
      "Free GST calculator for India at 0%, 0.25%, 3%, 5%, 18% and the 40% sin and luxury rate. Add tax to a price or extract it from a GST-inclusive amount.",
    intro:
      "Enter the amount, choose the GST rate and say whether the figure already includes tax. The calculator returns the taxable value, the tax split and the invoice total.",
    icon: "🧾",
    category: "Tax & GST",
    faqs: [
      {
        question: "How do I remove GST from a price?",
        answer:
          "Divide the inclusive amount by (1 + rate). So ₹1,180 at 18% has a taxable value of ₹1,180 ÷ 1.18 = ₹1,000 and ₹180 of GST.",
      },
      {
        question: "What is the difference between CGST/SGST and IGST?",
        answer:
          "A sale within one state is split into equal CGST and SGST halves. A sale between two states is charged as a single IGST, which the buyer can claim as input tax credit.",
      },
    ],
  },
  {
    slug: "brokerage-calculator",
    name: "Brokerage & charges calculator",
    short: "Full cost of an equity trade",
    description:
      "Itemise brokerage, STT, exchange and SEBI fees, stamp duty, DP charges and GST on an Indian equity trade, then see net profit after costs.",
    intro:
      "Choose the segment and broker, enter buy price, sell price and quantity. The calculator itemises every statutory charge and tells you the breakeven price per share.",
    icon: "🧮",
    category: "Trading & markets",
    faqs: [
      {
        question: "Why is delivery brokerage zero on discount brokers?",
        answer:
          "Most discount brokers charge ₹0 for equity delivery and only bill intraday or F&O orders, so the main costs on a delivery trade become STT, stamp duty, exchange charges and DP fees.",
      },
      {
        question: "What is the DP charge?",
        answer:
          "Depository participants charge when shares leave your demat account on a delivery sell — typically ₹20 per scrip, capped at 0.05% of the sell value by NSDL/CDSL rules.",
      },
      {
        question: "Is GST charged on STT?",
        answer: "No. GST at 18% applies to brokerage and exchange transaction charges only, not to STT, stamp duty or DP fees.",
      },
    ],
  },
  {
    slug: "currency-converter",
    name: "Currency converter (INR)",
    short: "Rupee value of dollars, dirhams, pounds and more",
    description:
      "Convert INR against USD, GBP, EUR, AED, SAR and 40 more currencies at the ECB reference rate stored in our own database, with its date.",
    intro:
      "Enter an amount, pick the two currencies and the converter crosses them through the rupee. The reference rates are refreshed daily by our own sync job, so a stale rate always shows its own date rather than pretending to be live.",
    icon: "💱",
    category: "Trading & markets",
    faqs: [
      {
        question: "Which exchange rate does this converter use?",
        answer:
          "The daily European Central Bank reference rate, published through frankfurter.app, with open.er-api.com filling Gulf and South Asian currencies the ECB does not list. We store the rates in our own database and refresh them once a day, so the page never calls a third-party API from your browser.",
      },
      {
        question: "Why is my bank or card charging more than this rate?",
        answer:
          "A bank sells you foreign currency at its own card or remittance rate and adds a markup that is typically 1-3.5% on top. The reference rate is an interbank mid rate with no markup, so treat this as the fair value, not the amount you will be billed.",
      },
      {
        question: "How do I read the rupees-per-unit table?",
        answer:
          "Each row is how many rupees one unit of that currency is worth. For a currency worth less than a rupee, such as the Japanese yen, the value is shown to more decimal places; the converter itself calculates with the full stored rate.",
      },
    ],
  },
  {
    slug: "gold-silver-petrol-rates",
    name: "Gold, silver & rates",
    short: "Gold and silver rates for Delhi, Mumbai, UP, Bihar and Rajasthan",
    description:
      "Spot gold, silver and Brent crude in dollars and rupees, plus 24K, 22K and silver counter rates for five Indian cities, each with its date.",
    intro:
      "Spot benchmarks for gold, silver and Brent crude, and 24K, 22K and silver counter rates for five Indian cities, each with the date the rate applies to.",
    icon: "🥇",
    category: "Trading & markets",
    href: "/gold-silver-petrol-rates",
    faqs: [
      {
        question: "Why do gold rates differ between cities?",
        answer:
          "Bullion associations publish a local rate that adds transport, local taxes and the jeweller's margin to the international price, so Delhi, Mumbai, Lucknow, Patna and Jaipur rarely quote the same number.",
      },
      {
        question: "What is included in the city gold and silver rate?",
        answer:
          "Each city card applies the 6% import duty and 3% GST to the day's spot value. That is the metal rate you negotiate from — making charges, wastage and the jeweller's margin are added on top.",
      },
    ],
  },
];

export function getTool(slug: string): ToolDefinition | null {
  return TOOLS.find((tool) => tool.slug === slug) ?? null;
}

/** Absolute link for a tool — its own route when `href` is set, otherwise /tools/<slug>. */
export function toolHref(tool: ToolDefinition): string {
  // `href` is editable in Admin, so an off-site or script-bearing value falls back to the
  // calculator's own page instead of turning every grid/footer link into an open redirect.
  return safeInternalPath(tool.href) ?? `/tools/${tool.slug}`;
}

/** Tools grouped for the grid, in TOOL_CATEGORIES order, empty categories dropped. */
export function toolsByCategory(tools: ToolDefinition[] = TOOLS): { category: string; tools: ToolDefinition[] }[] {
  const order = [...TOOL_CATEGORIES] as string[];
  for (const tool of tools) if (!order.includes(tool.category)) order.push(tool.category);
  return order
    .map((category) => ({ category, tools: tools.filter((tool) => tool.category === category) }))
    .filter((group) => group.tools.length > 0);
}
