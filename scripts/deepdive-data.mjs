// ============================================================
// MoneyNaama — IPO "Deep-Dive" dummy dataset (single source).
// Consumed by:
//   - scripts/seed.mjs             (fresh install / local reseed)
//   - scripts/gen-deepdive-sql.mjs (migration SQL for an existing DB,
//                                   e.g. Hostinger phpMyAdmin import)
// Columns live on `ipos`: promoter_pre, promoter_post, fresh_issue_cr,
// ofs_cr, revenue_cr, profit_cr, pe_ratio, rating, strengths, risks.
// strengths/risks are arrays; stored as newline-joined TEXT.
// Page copy English me (site voice), comments Hinglish.
// Brand rule: GMP-free — koi bhi GMP/gray-market field yahan nahi he.
// ============================================================

export const DEEPDIVE = {
  "cloudnest-digital": {
    promoter_pre: 68.4, promoter_post: 51.2, fresh_issue_cr: 300, ofs_cr: 80,
    revenue_cr: 420.5, profit_cr: 38.2, pe_ratio: 24.6, rating: 3.5,
    strengths: [
      "Recurring revenue: 70%+ of income comes from managed-services contracts.",
      "300+ enterprise customers; top-10 client concentration under 30%.",
      "Debt-free before the IPO; fresh issue funds growth capex only.",
    ],
    risks: [
      "Client concentration: top-5 clients contribute 28% of revenue.",
      "Pricing pressure and ~18% attrition in IT services hiring.",
      "The ₹80 Cr OFS is a promoter exit — no money reaches the company.",
    ],
  },
  "brightpay-fintech": {
    promoter_pre: 74.1, promoter_post: 58.9, fresh_issue_cr: 1100, ofs_cr: 350,
    revenue_cr: 960.4, profit_cr: 121.7, pe_ratio: 38.2, rating: 4.2,
    strengths: [
      "₹90,000 Cr+ annual payment volume with a stable take rate.",
      "RBI-compliant stack; no audit qualifications in its history.",
      "Net margin above 12% — better than most fintech peers.",
    ],
    risks: [
      "Regulatory changes (MDR, data localisation) touch the revenue model.",
      "Valuation: 38x P/E is well above the sector median.",
      "Top-3 merchant partners drive 40% of volume.",
    ],
  },
  "nexa-logistics-co": {
    promoter_pre: 81.0, promoter_post: 62.5, fresh_issue_cr: 420, ofs_cr: 200,
    revenue_cr: 1240.0, profit_cr: 64.3, pe_ratio: 29.8, rating: 3.8,
    strengths: [
      "Pan-India network of 42 warehouses with a 96% on-time delivery score.",
      "E-commerce contracts carry 3-year minimum-guarantee clauses.",
      "Fuel-cost pass-through clauses protect operating margins.",
    ],
    risks: [
      "Fuel and toll volatility can move operating margin by 200-300 bps.",
      "₹200 Cr OFS is a partial exit for early investors.",
      "Capex-heavy model: free cash flow negative for two years.",
    ],
  },
  "greenleaf-agro": {
    promoter_pre: 92.3, promoter_post: 70.6, fresh_issue_cr: 36, ofs_cr: 0,
    revenue_cr: 58.9, profit_cr: 4.1, pe_ratio: 14.2, rating: 3.1,
    strengths: [
      "Entirely a fresh issue — debt repayment and a new drying unit.",
      "35% export mix with repeat buyers in GCC markets.",
      "14x P/E — cheaper than FMCG peers.",
    ],
    risks: [
      "Monsoon and mandi price volatility drive raw-material costs.",
      "Promoter holding stays above 70% post-issue; minority voice is weak.",
      "Small size: listing liquidity may stay thin.",
    ],
  },
  "shine-solar-fab": {
    promoter_pre: 66.0, promoter_post: 49.8, fresh_issue_cr: 150, ofs_cr: 60,
    revenue_cr: 310.2, profit_cr: 22.6, pe_ratio: 18.9, rating: 4.0,
    strengths: [
      "1.4 GW order book — about 2.1 years of revenue cover.",
      "ALMM-listed modules with a strong government tender pipeline.",
      "Fresh issue doubles capacity (Phase-2 line).",
    ],
    risks: [
      "Imported polysilicon prices are the biggest margin driver.",
      "Tender cancellations shrink the order book.",
      "₹60 Cr OFS is a promoter exit.",
    ],
  },
  "urban-spice-foods": {
    promoter_pre: 88.5, promoter_post: 66.2, fresh_issue_cr: 30, ofs_cr: 18,
    revenue_cr: 44.7, profit_cr: 3.0, pe_ratio: 16.4, rating: 2.9,
    strengths: [
      "12,000+ retail touchpoints across north India.",
      "Two SKUs rank in their category top-3 for brand recall.",
    ],
    risks: [
      "SME-size issue: allotment and liquidity both stay volatile.",
      "Raw spice prices (chilli, turmeric) spike seasonally.",
      "Margin pressure from unorganised competition.",
    ],
  },
  "sharma-energy": {
    promoter_pre: 70.2, promoter_post: 55.4, fresh_issue_cr: 380, ofs_cr: 160,
    revenue_cr: 720.8, profit_cr: 96.4, pe_ratio: 15.7, rating: 4.4,
    strengths: [
      "1.2 GW of operating renewable capacity under 25-year PPAs.",
      "Three-year dividend payout record since listing.",
    ],
    risks: [
      "Debt-to-equity of 1.8x keeps interest-rate sensitivity high.",
      "Single-state PPA concentration at 45%.",
    ],
  },
  "city-infra": {
    promoter_pre: 77.9, promoter_post: 60.1, fresh_issue_cr: 260, ofs_cr: 150,
    revenue_cr: 890.0, profit_cr: 51.2, pe_ratio: 12.8, rating: 3.4,
    strengths: [
      "₹4,300 Cr EPC order book across roads and metro packages.",
      "12.8x P/E — cheap among infra peers.",
    ],
    risks: [
      "Working-capital cycle of 210 days keeps cash flow tight.",
      "Government client receivables exceed 30% of revenue.",
    ],
  },
  "skyline-tiles": {
    promoter_pre: 84.6, promoter_post: 64.0, fresh_issue_cr: 170, ofs_cr: 90,
    revenue_cr: 480.3, profit_cr: 39.8, pe_ratio: 11.9, rating: 3.2,
    strengths: [
      "Two Gujarat plants running at 85% capacity utilisation.",
      "Dealer network of 2,400+ counters.",
    ],
    risks: [
      "Gas price hikes cut per-square-foot margins.",
      "Demand links directly to the real-estate cycle.",
    ],
  },
  "puredairy-organics": {
    promoter_pre: 90.1, promoter_post: 68.7, fresh_issue_cr: 140, ofs_cr: 80,
    revenue_cr: 260.5, profit_cr: 12.9, pe_ratio: 21.3, rating: 3.0,
    strengths: [
      "Organic certification supports premium pricing.",
      "Cold-chain network across six states.",
    ],
    risks: [
      "Milk procurement prices stay seasonally volatile.",
      "Large FMCG players are entering the organic segment.",
    ],
  },
  "voltedge-mobility": {
    promoter_pre: 72.8, promoter_post: 54.9, fresh_issue_cr: 400, ofs_cr: 210,
    revenue_cr: 540.6, profit_cr: 47.3, pe_ratio: 27.5, rating: 4.1,
    strengths: [
      "EV powertrain design wins with exclusive contracts at three large OEMs.",
      "Factory qualified under the PLI scheme.",
    ],
    risks: [
      "OEM concentration: top-2 clients are 55% of revenue.",
      "Chemistry shifts (LFP vs sodium) demand fresh R&D capex.",
    ],
  },
  "mehta-jewels": {
    promoter_pre: 86.3, promoter_post: 65.8, fresh_issue_cr: 120, ofs_cr: 70,
    revenue_cr: 610.9, profit_cr: 28.4, pe_ratio: 13.6, rating: 2.8,
    strengths: [
      "28 stores with an average vintage of nine years.",
      "Hallmark-only inventory policy.",
    ],
    risks: [
      "Gold price volatility moves inventory value.",
      "Thin 4.6% margin — a volume-driven model.",
    ],
  },
  "freshkart-retail": {
    promoter_pre: 79.4, promoter_post: 61.0, fresh_issue_cr: 40, ofs_cr: 22,
    revenue_cr: 95.2, profit_cr: 2.1, pe_ratio: 24.9, rating: 2.6,
    strengths: [
      "Tier-2 focus keeps it away from metro competition.",
      "Private-label mix of 22% lifts margins.",
    ],
    risks: [
      "Net margin of 2.2% leaves a thin cushion.",
      "SME issue: listing liquidity stays low.",
    ],
  },
  "riverline-infra": {
    promoter_pre: 75.5, promoter_post: 58.3, fresh_issue_cr: 300, ofs_cr: 120,
    revenue_cr: 640.0, profit_cr: 44.8, pe_ratio: 14.1, rating: 3.6,
    strengths: [
      "Road and EPC orders in four states; ₹3,900 Cr book.",
      "Two HAM projects in the bid pipeline.",
    ],
    risks: [
      "Receivables average eight months.",
      "Rate-hike cycles make debt servicing costlier.",
    ],
  },
  "aroma-home-care": {
    promoter_pre: 93.2, promoter_post: 71.5, fresh_issue_cr: 32, ofs_cr: 12,
    revenue_cr: 38.6, profit_cr: 3.4, pe_ratio: 15.8, rating: 3.0,
    strengths: [
      "D2C plus retail double engine with a 41% repeat rate.",
      "Zero-debt balance sheet.",
    ],
    risks: [
      "Marketing spend at 18% of revenue is needed to scale.",
      "Small issue size keeps allotment odds volatile.",
    ],
  },
  "orbit-precision-parts": {
    promoter_pre: 69.7, promoter_post: 52.6, fresh_issue_cr: 330, ofs_cr: 150,
    revenue_cr: 410.4, profit_cr: 52.6, pe_ratio: 22.4, rating: 4.3,
    strengths: [
      "Defence and auto exports form 48% of the revenue mix.",
      "12.8% net margin — top quartile among precision peers.",
    ],
    risks: [
      "Defence orders are cyclical and tender-based.",
      "Customer concentration: top-3 at 46%.",
    ],
  },
};

/** DB-row form: strengths/risks newline-joined TEXT me. */
export function deepdiveRows(slug) {
  const d = DEEPDIVE[slug];
  if (!d) return null;
  return {
    ...d,
    strengths: (d.strengths ?? []).join("\n"),
    risks: (d.risks ?? []).join("\n"),
  };
}
