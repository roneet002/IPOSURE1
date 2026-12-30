/**
 * IPO detail-page blocks ka generator (MoneyNaama).
 *
 * Ye file `ipos.detail_json` ka JSON banati hai — subscription, lot-size, reservation,
 * day-wise status, valuations, financials chart, promoters, objectives, peers, contacts, FAQs.
 * Sab values IPO ke APNE columns (price band, lot size, issue size, revenue, profit, P/E) se
 * derive hoti hain + slug-hash jitter, isliye:
 *   - figures aapas me consistent rehte hain (lot table ka amount = shares × upper price),
 *   - dobara chalane par same output (deterministic),
 *   - koi real company ka data copy nahi kiya gaya (sab fictional demo values).
 *
 * Use: scripts/gen-ipo-detail-sql.mjs (Hostinger migration) aur scripts/seed.mjs (local seed).
 */

const IN = (n) => Math.round(n).toLocaleString("en-IN");

/** 32-bit slug hash — deterministic "randomness" per IPO. */
function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h | 0);
}

/** 0..1 value from hash, nth digit-bucket (har block ko apna stable stream milta hai). */
function frac(seed, n) {
  const x = Math.sin(seed * 97 + n * 31) * 10000;
  return x - Math.floor(x);
}

/** [min..max] range se 2-decimal number. */
function pick(seed, n, min, max, dp = 2) {
  return parseFloat((min + frac(seed, n) * (max - min)).toFixed(dp));
}

/** Indian lakh/crore share count ("2,64,00,000"). */
function shares(n) {
  return IN(n);
}
/** ₹ amount in Indian format, no decimals. */
function rupees(n) {
  return `₹${IN(n)}`;
}
function cr(n) {
  return `₹${parseFloat(n.toFixed(2))} Cr`;
}

const PROMOTER_POOL = [
  ["Alok Mehta", "Sunita Mehta", "Mehta Family Trust"],
  ["Rakesh Vyas", "Neha Vyas", "Vyas Enterprises Pvt Ltd"],
  ["Sanjay Kulkarni", "Priya Kulkarni", "Kulkarni Holdings LLP"],
  ["Imran Sheikh", "Farida Sheikh", "Sheikh Industries Pvt Ltd"],
  ["Deepak Bansal", "Anjali Bansal", "Bansal Ventures Pvt Ltd"],
  ["Vikram Rao", "Lakshmi Rao", "Rao Capital Partners"],
  ["Harish Chandra", "Meena Chandra", "Chandra Group of Companies"],
  ["Sandeep Grover", "Ritu Grover", "Grover Family Office LLP"],
];

/**
 * Industry -> peer sector. Detail page ka "Peers Comparison" aur home ke Deep-Dive tab
 * pehle exact `industry` string se match karte the; 16 demo IPO me 14 alag industries
 * hone se solar ke saath spices peer ban rahe the. Pehle same sector, phir adjacent.
 */
const SECTOR_OF_INDUSTRY = {
  solar: "energy",
  power: "energy",
  "ev components": "auto",
  "auto components": "auto",
  fmcg: "consumer",
  consumer: "consumer",
  retail: "consumer",
  jewellery: "consumer",
  agriculture: "agri",
  fintech: "finance",
  "it services": "tech",
  infrastructure: "infra",
  logistics: "infra",
  "building materials": "infra",
};

/** Sector DB me naya / unknown ho to kin sectors me peers dhoondhne hein (order matters). */
const ADJACENT_SECTOR = {
  energy: ["auto", "infra"],
  auto: ["energy", "infra"],
  consumer: ["agri", "finance"],
  agri: ["consumer", "infra"],
  finance: ["tech", "consumer"],
  tech: ["finance", "consumer"],
  infra: ["energy", "consumer"],
};

/** Admin industry freely likhta he, isliye case/whitespace-insensitive lookup. */
export function sectorOf(industry) {
  const key = String(industry ?? "").trim().toLowerCase();
  return SECTOR_OF_INDUSTRY[key] ?? null;
}

/**
 * Peer IPO chunne ka ek hi source — scripts/seed.mjs aur
 * scripts/gen-ipo-detail-sql.mjs dono yahi call karte hain, taaki local seed aur
 * Hostinger migration ka peers data same rahe.
 * @param {{slug:string,name:string,industry:string|null,pe_ratio:number|null,revenue_cr:number|null}[]} rows
 * @param {{slug:string,industry:string|null}} row
 */
export function selectPeers(rows, row, limit = 4) {
  const mine = sectorOf(row.industry);
  const order = mine ? [mine, ...(ADJACENT_SECTOR[mine] ?? [])] : [];
  const rank = (industry) => {
    const i = order.indexOf(sectorOf(industry));
    return i === -1 ? order.length : i;
  };
  return (rows ?? [])
    .filter((r) => r.slug !== row.slug)
    .map((r, i) => ({ r, i, k: rank(r.industry) }))
    .sort((a, b) => a.k - b.k || a.i - b.i)
    .slice(0, limit)
    .map(({ r }) => ({ name: r.name, pe_ratio: r.pe_ratio, revenue_cr: r.revenue_cr }));
}

const CITY_POOL = [
  ["Plot 42, MIDC Industrial Estate, Chakan", "Pune", "Maharashtra", "410501"],  ["Survey 88/2, GIDC Estate, Vatva", "Ahmedabad", "Gujarat", "382445"],
  ["Unit 7, Sector 18, Industrial Area", "Faridabad", "Haryana", "121003"],
  ["Block C, KIADB Industrial Area", "Belagavi", "Karnataka", "590008"],
  ["Door No. 12-3-45, IDA Kukatpally", "Hyderabad", "Telangana", "500072"],
  ["Plot 19, RIICO Industrial Area", "Jaipur", "Rajasthan", "302028"],
  ["74/2, Ambattur Industrial Estate", "Chennai", "Tamil Nadu", "600058"],
  ["Sector V, Salt Lake", "Kolkata", "West Bengal", "700091"],
];

const REGISTRAR_CONTACTS = {
  "Meridian Registrar Services": {
    phone: "+91 22 6100 4400",
    email: "ipo@meridianregistrar.in",
    website: "https://example.com/meridian-registrar",
    address: "12th Floor, Aurora Trade House, Lower Parel, Mumbai, Maharashtra, 400013",
  },
  "EquityLine Registrars": {
    phone: "+91 80 4123 7700",
    email: "support@equitylineregistrars.in",
    website: "https://example.com/equityline-registrars",
    address: "No. 21, Residency Road, Ashok Nagar, Bengaluru, Karnataka, 560025",
  },
  "Corpus Registry Ltd": {
    phone: "+91 11 4350 9900",
    email: "ipo@corpusregistry.in",
    website: "https://example.com/corpus-registry",
    address: "Core 4A, Sector 16A, Noida, Uttar Pradesh, 201301",
  },
};

/**
 * @param {{name:string,slug:string,category:string,industry:string|null,website:string|null,
 *   registrar:string|null,price_min:number|null,price_max:number|null,lot_size:number|null,
 *   issue_size_cr:number|null,fresh_issue_cr:number|null,ofs_cr:number|null,
 *   revenue_cr:number|null,profit_cr:number|null,pe_ratio:number|null,
 *   open_date:string|null,close_date:string|null,allotment_date:string|null,listing_date:string|null}} ipo
 * @param {{name:string,pe_ratio:number|null,revenue_cr:number|null}[]} peers
 * @param {{total?:number|null,qib?:number|null,nii?:number|null,rii?:number|null}|null} sub
 *        `subscriptions` table ke real values — mile to wahi use hote hain, warna derived.
 */
export function buildDetail(ipo, peers = [], sub = null) {
  const seed = hash(ipo.slug);
  const pmin = Number(ipo.price_min ?? 0);
  const pmax = Number(ipo.price_max ?? pmin);
  const lot = Number(ipo.lot_size ?? 0);
  const issueCr = Number(ipo.issue_size_cr ?? 0);
  const freshCr = Number(ipo.fresh_issue_cr ?? 0);
  const ofsCr = Number(ipo.ofs_cr ?? Math.max(issueCr - freshCr, 0));
  const revenue = Number(ipo.revenue_cr ?? 0);
  const profit = Number(ipo.profit_cr ?? 0);
  const pe = Number(ipo.pe_ratio ?? 0);
  const isSme = ipo.category === "sme";
  const band = pmin && pmax ? (pmin === pmax ? `₹${pmin}` : `₹${pmin}–₹${pmax}`) : "—";
  /** "YYYY-MM-DD" — string ho to as-is, JS Date ho to local parts se (varna year labels NaN hote hain). */
  const d = (v) => {
    if (!v) return null;
    if (v instanceof Date) {
      if (isNaN(v)) return null;
      const p = (n) => String(n).padStart(2, "0");
      return `${v.getFullYear()}-${p(v.getMonth() + 1)}-${p(v.getDate())}`;
    }
    return String(v).slice(0, 10);
  };
  /** "2027-01-01" -> "1 Jan 2027" (public page par ISO date nahi, human date chahiye). */
  const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const fd = (v) => {
    const s = d(v);
    if (!s) return null;
    const [y, m, day] = s.split("-").map(Number);
    return y && m && day ? `${day} ${MON[m - 1]} ${y}` : s;
  };

  // ---- share counts (upper band par) --------------------------------------
  const totalShares = pmax > 0 ? (issueCr * 1e7) / pmax : 0;
  const freshShares = pmax > 0 ? (freshCr * 1e7) / pmax : 0;
  const ofsShares = Math.max(totalShares - freshShares, 0);
  const lotValue = lot * (pmax || 1);

  // ---- reservation split ---------------------------------------------------
  const split = isSme
    ? { qib: 1, nii: 29, bhni: 19.6, shni: 9.4, retail: 69.5, employee: 0.5 }
    : { qib: 50, nii: 15, bhni: 10, shni: 5, retail: 35, employee: 0 };

  const resRow = (category, percent, indent = false) => {
    const sh = (totalShares * percent) / 100;
    const minLots = category.startsWith("bHNI") ? 27 : category.startsWith("sHNI") ? 6 : 1;
    const allottees = lot > 0 ? Math.floor(sh / (lot * minLots)) : 0;
    return {
      category,
      sharesOffered: `${shares(sh)} (${parseFloat(percent.toFixed(2))}%)`,
      maxAllottees: indent || category.startsWith("bHNI") || category.startsWith("sHNI") ? IN(allottees) : IN(Math.floor(sh / (lot || 1))),
      percent: parseFloat(percent.toFixed(2)),
      ...(indent ? { indent: true } : {}),
    };
  };

  const reservation = [];
  if (split.qib > 0) reservation.push(resRow("QIB Shares Offered", split.qib));
  if (split.nii > 0) reservation.push(resRow("NII (HNI) Shares Offered", split.nii));
  if (split.bhni > 0) reservation.push(resRow("bHNI > ₹10L", split.bhni, true));
  if (split.shni > 0) reservation.push(resRow("sHNI < ₹10L", split.shni, true));
  reservation.push(resRow("Retail Shares Offered", split.retail));
  if (split.employee > 0) reservation.push(resRow("Employee Shares Offered", split.employee));

  const pctOf = (k) => `${parseFloat(split[k].toFixed(2))}%`;

  // ---- lot-size ladder -----------------------------------------------------
  const retailMax = Math.max(Math.floor(200000 / lotValue), 1);
  const shniMin = retailMax + 1;
  const shniMax = Math.max(Math.floor(1000000 / lotValue), shniMin);
  const bhniMin = shniMax + 1;
  const bhniMax = Math.max(Math.floor(10000000 / lotValue), bhniMin);
  const lotRow = (application, lots) => ({
    application,
    lots: String(lots),
    shares: IN(lots * lot),
    amount: rupees(lots * lot * pmax),
  });
  const lots = lot
    ? [
        lotRow("Retail (min)", 1),
        lotRow("Retail (max)", retailMax),
        lotRow("sHNI (min)", shniMin),
        lotRow("sHNI (max)", shniMax),
        lotRow("bHNI (min)", bhniMin),
        lotRow("bHNI (max)", bhniMax),
      ]
    : [];

  // ---- subscription multiples (final) --------------------------------------
  const num = (v) => (v === null || v === undefined || v === "" ? null : Number(v));
  const qibX = num(sub?.qib) ?? pick(seed, 1, isSme ? 2 : 9, isSme ? 9 : 26);
  const niiX = num(sub?.nii) ?? pick(seed, 2, isSme ? 4 : 11, isSme ? 18 : 31);
  const riiX = num(sub?.rii) ?? pick(seed, 3, 2.4, 13.5);
  const bhniX = pick(seed, 4, 9, 34);
  const shniX = pick(seed, 5, 5, 21);
  const empX = pick(seed, 6, 0.8, 9.5);
  const totalX =
    num(sub?.total) ?? parseFloat(((qibX * split.qib + niiX * split.nii + riiX * split.retail) / 100).toFixed(2));
  const x = (v) => `${parseFloat(v.toFixed(2))}x`;

  const subscription = [
    { category: "Qualified Institutional Buyers (QIBs)", times: x(qibX) },
    { category: "Non-Institutional Investors (NIIs)", times: x(niiX) },
    { category: "Retail Individual Investors (RIIs)", times: x(riiX) },
    { category: "sHNI (₹2–10 Lakhs)", times: x(shniX) },
    { category: "bHNI (> ₹10 Lakhs)", times: x(bhniX) },
  ];
  if (split.employee > 0) subscription.push({ category: "Employee", times: x(empX) });
  subscription.push({ category: "Total", times: x(totalX) });

  // ---- day-wise status -----------------------------------------------------
  const open = d(ipo.open_date);
  const close = d(ipo.close_date);
  const dayCount = open && close ? Math.min(Math.max(Math.round((Date.parse(close) - Date.parse(open)) / 86400000) + 1, 1), 5) : 3;
  const ramp = [0.24, 0.41, 0.63, 0.85, 1];
  const asOnDay = (i) => {
    if (!open) return `Day ${i + 1}`;
    const dt = new Date(Date.parse(open) + i * 86400000);
    return `${String(dt.getDate()).padStart(2, "0")}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getFullYear()).slice(2)} 05:00 PM`;
  };
  const statusDays = Array.from({ length: dayCount }, (_, i) => {
    const f = ramp[Math.min(i, ramp.length - 1)];
    return {
      day: `Day ${i + 1}`,
      asOn: asOnDay(i),
      qib: x(qibX * f),
      nii: x(niiX * f),
      bhni: x(bhniX * f),
      shni: x(shniX * f),
      retail: x(riiX * f),
      total: x(totalX * f),
    };
  });

  // ---- valuations ----------------------------------------------------------
  const pePost = pe || pick(seed, 7, 9, 32, 2);
  const pePre = parseFloat((pePost * pick(seed, 8, 1.05, 1.35, 3)).toFixed(2));
  const epsPost = pmax > 0 && pePost > 0 ? parseFloat((pmax / pePost).toFixed(2)) : 0;
  const epsPre = pmax > 0 && pePre > 0 ? parseFloat((pmax / pePre).toFixed(2)) : 0;
  const roe = pick(seed, 9, 7, 26);
  const roce = pick(seed, 10, 6, 22);
  const ronw = pick(seed, 11, 8, 28);
  const patMargin = revenue > 0 ? parseFloat(((profit / revenue) * 100).toFixed(2)) : 0;
  const marketCap = parseFloat((pePost * Math.max(profit, 1) * pick(seed, 12, 3.4, 6.2, 3)).toFixed(2));

  const valuations = {
    earnings: [
      { label: "EPS Pre IPO", value: epsPre ? `₹${epsPre}/-` : "—" },
      { label: "EPS Post IPO", value: epsPost ? `₹${epsPost}/-` : "—" },
      { label: "P/E Pre IPO", value: String(pePre) },
      { label: "P/E Post IPO", value: String(pePost) },
    ],
    returns: [
      { label: "ROE", value: `${roe}%` },
      { label: "ROCE", value: `${roce}%` },
      { label: "RoNW", value: `${ronw}%` },
      { label: "PAT Margin", value: `${patMargin}%` },
    ],
    fundamentals: [
      { label: "Debt / Equity", value: String(pick(seed, 13, 0.05, 1.6, 2)) },
      { label: "Price / Book", value: String(pick(seed, 14, 0.9, 4.8, 2)) },
      { label: "Market Cap", value: cr(marketCap) },
    ],
  };

  // ---- financials chart (4 periods) ---------------------------------------
  const fyEnd = (y) => `31-Mar-${String(y).slice(2)}`;
  // Listing se pehle ka completed FY (Mar) + uska H1 interim — future period na dikhe.
  const listDate = d(ipo.listing_date);
  const ly = Number(listDate?.slice(0, 4)) || 2026;
  const lm = Number(listDate?.slice(5, 7)) || 12;
  const y0 = lm > 6 ? ly : ly - 1;
  const growth = [0.61, 0.79, 1, 1.08];
  const financials = [
    { period: fyEnd(y0 - 2), totalAssets: 0, totalRevenue: 0, pat: 0, netWorth: 0, reserves: 0, borrowing: 0 },
    { period: fyEnd(y0 - 1), totalAssets: 0, totalRevenue: 0, pat: 0, netWorth: 0, reserves: 0, borrowing: 0 },
    { period: fyEnd(y0), totalAssets: 0, totalRevenue: 0, pat: 0, netWorth: 0, reserves: 0, borrowing: 0 },
    { period: `30-Sep-${String(y0).slice(2)}`, totalAssets: 0, totalRevenue: 0, pat: 0, netWorth: 0, reserves: 0, borrowing: 0 },
  ].map((row, i) => {
    const g = growth[i];
    const j = 0.9 + frac(seed, 20 + i) * 0.2;
    const rev = revenue * g * j;
    const pat = profit * g * (0.85 + frac(seed, 26 + i) * 0.3);
    return {
      ...row,
      totalAssets: parseFloat((rev * pick(seed, 30 + i, 1.3, 2.1, 3)).toFixed(1)),
      totalRevenue: parseFloat(rev.toFixed(1)),
      pat: parseFloat(Math.max(pat, 0.4).toFixed(1)),
      netWorth: parseFloat((Math.max(profit, 1) * pick(seed, 36 + i, 5.5, 9.5, 3)).toFixed(1)),
      reserves: parseFloat((Math.max(profit, 1) * pick(seed, 42 + i, 3.5, 7, 3)).toFixed(1)),
      borrowing: parseFloat((rev * pick(seed, 48 + i, 0.18, 0.55, 3)).toFixed(1)),
    };
  });

  // ---- promoters / objectives ---------------------------------------------
  const names = PROMOTER_POOL[seed % PROMOTER_POOL.length];
  const preH = pick(seed, 55, 92, 100, 2);
  const postH = pick(seed, 56, 62, 84, 2);
  const capex = parseFloat((freshCr * 0.42).toFixed(2));
  const wc = parseFloat((freshCr * 0.28).toFixed(2));
  const debt = parseFloat((freshCr * 0.2).toFixed(2));
  const general = parseFloat(Math.max(freshCr - capex - wc - debt, 0).toFixed(2));
  const objectives = [
    `Funding capital expenditure for the expansion of ${ipo.industry ?? "the"} facility — ${cr(capex)}`,
    `Working capital and inventory requirements — ${cr(wc)}`,
    `Repayment / pre-payment of certain borrowings — ${cr(debt)}`,
    `General corporate purposes and inorganic growth — ${cr(general)}`,
  ];

  // ---- peers ---------------------------------------------------------------
  const peerRows = peers.slice(0, 4).map((p, i) => ({
    name: p.name,
    pb: String(pick(seed, 60 + i, 0.8, 4.6, 2)),
    pe: p.pe_ratio !== null && p.pe_ratio !== undefined ? String(parseFloat(Number(p.pe_ratio).toFixed(2))) : "N/A",
    ronw: `${pick(seed, 66 + i, 6, 24, 1)}%`,
    revenue: p.revenue_cr !== null && p.revenue_cr !== undefined ? cr(Number(p.revenue_cr)) : "N/A",
  }));

  // ---- contacts ------------------------------------------------------------
  const city = CITY_POOL[seed % CITY_POOL.length];
  const domain = (ipo.website ?? "").replace(/^https?:\/\//, "").split("/")[0] || "example.com";
  const reg = REGISTRAR_CONTACTS[ipo.registrar ?? ""] ?? {
    phone: "+91 22 6100 4400",
    email: "ipo@registrar.in",
    website: "https://example.com/registrar",
    address: "Ground Floor, Registry House, Mumbai, Maharashtra, 400001",
  };
  const companyContact = {
    name: `${ipo.name} IPO`,
    phone: `+91 ${70 + (seed % 20)}${String(seed % 100).padStart(2, "0")} ${String(10000000 + (seed % 89999999)).slice(0, 8)}`,
    email: `cs@${domain}`,
    website: ipo.website ?? `https://${domain}`,
    address: `${city[0]}, ${city[1]}, ${city[2]} ${city[3]}`,
  };
  const registrarContact = { name: ipo.registrar ?? "Registrar to the Issue", ...reg };

  // ---- FAQs ----------------------------------------------------------------
  const nm = ipo.name;
  const faqs = [
    {
      q: `What is ${nm} IPO?`,
      a: `${nm} IPO is a ${isSme ? "SME" : "mainboard"} book-built issue of ${cr(issueCr)} in the ${ipo.industry ?? "general"} sector, priced at ${band} per equity share with a lot size of ${lot || "—"} shares.`,
    },
    {
      q: `What is the price band of ${nm} IPO?`,
      a: `The price band is ${band} per equity share of face value ₹10. The cut-off price is the upper end of the band, i.e. ${pmax ? `₹${pmax}` : "—"}.`,
    },
    {
      q: `What is the lot size and minimum investment?`,
      a: `One lot is ${lot || "—"} shares, so the minimum retail application is ${lot && pmax ? rupees(lot * pmax) : "—"} at the upper price band. Retail bidders can apply for up to ${retailMax} lots (${IN(retailMax * lot)} shares).`,
    },
    {
      q: `When did the ${nm} IPO open and close?`,
      a: `The issue opened on ${fd(ipo.open_date) ?? "—"} and closed on ${fd(ipo.close_date) ?? "—"}. Basis-of-allotment is finalised on ${fd(ipo.allotment_date) ?? "—"} and the shares list on ${fd(ipo.listing_date) ?? "—"}.`,
    },
    {
      q: `How subscribed was the ${nm} IPO?`,
      a: `At close the issue was subscribed ${x(totalX)} times overall — QIBs ${x(qibX)}, Non-Institutional Investors ${x(niiX)} and Retail Individual Investors ${x(riiX)}.`,
    },
    {
      q: `What is the reservation category split?`,
      a: `Retail ${pctOf("retail")}, HNI ${pctOf("nii")} and QIB ${pctOf("qib")} of the net offer${split.employee > 0 ? `, with ${pctOf("employee")} reserved for employees` : ""}.`,
    },
    {
      q: `Who is the registrar and the lead manager?`,
      a: `${ipo.registrar ?? "The registrar to the issue"} is the registrar to the issue, and ${names[2]} acts as the book-running lead manager for this offering.`,
    },
    {
      q: `What are the use of proceeds / issue objectives?`,
      a: objectives.join(" "),
    },
  ];

  return {
    subscription,
    subscriptionNote: `${nm} IPO subscription status shows demand across QIB, NII and retail categories, helping investors understand participation levels.`,
    keyValues: [
      { label: "Price band", value: `${band} per equity share` },
      { label: "Face value", value: "₹10 per equity share" },
      { label: "Lot size", value: lot ? `${lot} shares` : "—" },
      { label: "Minimum investment", value: lot && pmax ? rupees(lot * pmax) : "—" },
      { label: "Issue size", value: cr(issueCr) },
      {
        label: "Total issue size",
        value: totalShares ? `${shares(totalShares)} shares (aggregating up to ${cr(issueCr)})` : "—",
      },
      {
        label: "Fresh issue",
        value: freshShares ? `${shares(freshShares)} shares (aggregating up to ${cr(freshCr)})` : cr(freshCr),
      },
      {
        label: "Offer for sale (OFS)",
        value: ofsShares ? `${shares(ofsShares)} shares (aggregating up to ${cr(ofsCr)})` : cr(ofsCr),
      },
      { label: "Retail portion", value: pctOf("retail") },
      { label: "NII portion", value: pctOf("nii") },
      { label: "QIB portion", value: pctOf("qib") },
      { label: "Listing at", value: isSme ? "NSE Emerging" : "BSE, NSE" },
      { label: "Listing date", value: fd(ipo.listing_date) ?? "—" },
      { label: "Registrar", value: ipo.registrar ?? "—" },
      { label: "Lead manager", value: names[2] },
      { label: "P/E (post-issue, upper band)", value: pePost ? String(pePost) : "—" },
    ],
    lotIntro: lot
      ? `Investors can bid for a minimum of ${lot} shares and in multiples thereof. The table below shows the minimum and maximum investment by Retail investors and HNIs in terms of shares and amount.`
      : "",
    lots,
    documents: [
      { label: "DRHP", url: "" },
      { label: "RHP", url: "" },
      { label: "Final Prospectus", url: "" },
      { label: "Advertising Material", url: "" },
    ],
    reservationIntro: `${nm} IPO reservation details show category-wise allocation of shares. Out of the total ${shares(totalShares)} shares, approximately ${pctOf("qib")} is reserved for QIB, ${pctOf("nii")} for NII, ${pctOf("retail")} for retail investors${split.employee > 0 ? `, and ${pctOf("employee")} for employees` : ""}.`,
    reservation,
    reservationTotal: shares(totalShares),
    statusIntro: `The IPO is currently subscribed ${x(totalX)}, indicating ${totalX > 10 ? "very strong" : totalX > 3 ? "steady" : "moderate"} demand across investor categories.`,
    statusDays,
    applications: {
      total: `${IN(40000 + Math.floor(frac(seed, 70) * 460000))} (approx)`,
      bhni: x(bhniX * 0.42),
      shni: x(shniX * 0.55),
      retail: x(riiX * 0.68),
    },
    statusNote: "Subscription shows how many times the shares on offer were applied for, by investor category.",
    valuations,
    valuationsNote: "Illustrative figures derived from the offer document — for education only, not investment advice.",
    financials,
    financialsNote: `${nm} financials show revenue growth and profitability trends over recent periods, indicating business stability.`,
    promotersText: `${names[0]}, ${names[1]} and ${names[2]} are the promoters of ${nm}. The promoter group continues to hold a majority stake after the offer for sale component of this issue.`,
    promoterPre: `${preH}%`,
    promoterPost: `${postH}%`,
    objectives,
    peers: peerRows,
    companyContact,
    registrarContact,
    faqs,
  };
}
