// IPO SURE — database seed (dev)
// Run: node scripts/seed.mjs   (requires MariaDB running; see .env for credentials)
// Wipes and re-inserts demo data. Do NOT run on production.
import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load .env manually (simple parser)
const envPath = path.join(__dirname, "..", ".env");
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

const conn = await mysql.createConnection({
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "iposure",
  charset: "utf8mb4",
});

console.log("Connected. Seeding iposure database...");

// ---- wipe (FK-safe order) ----
for (const t of ["gmp","subscriptions","performances","events","timelines","news","podcasts","faqs","glossary","learn","subscribers","ipos","users","settings"]) {
  await conn.query(`DELETE FROM ${t}`);
}
await conn.query("ALTER TABLE ipos AUTO_INCREMENT = 1");
await conn.query("ALTER TABLE users AUTO_INCREMENT = 1");

// ---- users ----
const users = [
  { name: "Super Admin", email: "superadmin@iposure.com", role: "superadmin", pass: "Superadmin@123" },
  { name: "Site Admin", email: "admin@iposure.com", role: "admin", pass: "Admin@123" },
  { name: "Content Editor", email: "editor@iposure.com", role: "editor", pass: "Editor@123" },
];
for (const u of users) {
  const hash = await bcrypt.hash(u.pass, 10);
  await conn.query(
    "INSERT INTO users (name, email, password_hash, role) VALUES (?,?,?,?)",
    [u.name, u.email, hash, u.role]
  );
}
console.log("users: 3 seeded (superadmin@iposure.com / admin@iposure.com / editor@iposure.com)");

// ---- settings ----
const settings = [
  ["site_name", "IPO SURE"],
  ["tagline", "IPO • GMP • LISTING"],
  ["hero_eyebrow.en", "IPO • GMP • LISTING — SIMPLIFIED"],
  ["hero_eyebrow.hi", "IPO • GMP • लिस्टिंग — सरल भाषा में"],
  ["hero_title.en", "Har IPO, ek saaf-saaf page."],
  ["hero_title.hi", "हर IPO, एक साफ-साफ पेज।"],
  ["hero_subtitle.en", "IPO SURE par open IPOs, upcoming issues aur listing gains — calm layout me, taaki aap bina noise ke decide kar sakein."],
  ["hero_subtitle.hi", "IPO SURE पर ओपन IPO, आने वाले इश्यू और लिस्टिंग गेन — शांत लेआउट में, ताकि आप बिना शोर के फैसला कर सकें।"],
  ["hero_cta_primary.en", "Explore Open IPOs"],
  ["hero_cta_primary.hi", "ओपन IPO देखें"],
  ["hero_cta_secondary.en", "Today's GMP"],
  ["hero_cta_secondary.hi", "आज का GMP"],
  ["announcement_bar", ""],
  ["footer_about.en", "IPO SURE — IPO, GMP aur listing ki simple, honest jaankari. Har IPO ka ek saaf-saaf page."],
  ["footer_about.hi", "IPO SURE — IPO, GMP और लिस्टिंग की सरल, ईमानदार जानकारी। हर IPO का एक साफ-साफ पेज।"],
  ["newsletter_title.en", "Daily IPO alert chahiye?"],
  ["newsletter_title.hi", "रोज़ाना IPO अलर्ट चाहिए?"],
  ["newsletter_subtitle.en", "Har subah open IPOs ka short summary — bina spam ke."],
  ["newsletter_subtitle.hi", "हर सुबह ओपन IPO का छोटा सारांश — बिना स्पैम के।"],
  ["gmp_updated_label.en", "Updated today • 09:30 AM • Indicative only"],
  ["gmp_updated_label.hi", "आज अपडेट • 09:30 AM • केवल संकेतात्मक"],
  ["contact_email", "hello@iposure.com"],
  ["contact_phone", ""],
  ["contact_address", ""],
  ["socials", JSON.stringify({ twitter: "", youtube: "", spotify: "", telegram: "" })],
  ["disclaimer.en", "Disclaimer: IPO SURE ke data sirf jaankari ke liye hain — yeh investment advice nahi hai. Invest karne se pehle RHP/prospectus padhein."],
  ["disclaimer.hi", "अस्वीकरण: IPO SURE का डेटा केवल जानकारी के लिए है — यह निवेश सलाह नहीं है। निवेश से पहले RHP/प्रॉस्पेक्टस पढ़ें।"],
  ["seo_title.en", "IPO SURE — Mainboard IPO List, GMP, Allotment & Listing Performance"],
  ["seo_title.hi", "IPO SURE — मेनबोर्ड IPO लिस्ट, GMP, अलॉटमेंट और लिस्टिंग परफॉर्मेंस"],
  ["seo_description.en", "IPO SURE brings every Mainboard IPO on one clean page — open issues, upcoming IPOs, GMP, allotment status, calendar and listing performance."],
  ["seo_description.hi", "IPO SURE हर मेनबोर्ड IPO को एक साफ पेज पर लाता है — ओपन इश्यू, अपकमिंग IPO, GMP, अलॉटमेंट स्टेटस, कैलेंडर और लिस्टिंग परफॉर्मेंस।"],
];
for (const [k, v] of settings) {
  await conn.query("INSERT INTO settings (skey, sval) VALUES (?,?)", [k, v]);
}
console.log("settings: seeded");

// ---- IPOs ----
// [name, slug, cat, industry, tag, priceMin, priceMax, lot, issueCr, open, close, allotment, listing, status, about, website, registrar]
const ipos = [
  ["Shine Solar Fab", "shine-solar-fab", "mainboard", "Solar", "hot", 118, 124, 120, 210, "2026-12-02", "2026-12-04", "2026-12-09", "2026-12-11", "open",
    "Solar module manufacturer with an order book of 1.4 GW across utility and rooftop segments.", "https://example.com/shine-solar", "KFin Technologies"],
  ["Urban Spice Foods", "urban-spice-foods", "sme", "FMCG", "new", 92, 97, 150, 48, "2026-12-02", "2026-12-04", "2026-12-09", "2026-12-11", "open",
    "Packaged spices and ready-to-cook mixes brand with a strong north-India retail network.", "https://example.com/urban-spice", "Link Intime India"],
  ["Nexa Logistics Co.", "nexa-logistics-co", "mainboard", "Logistics", "hot", 201, 212, 70, 620, "2026-12-03", "2026-12-05", "2026-12-10", "2026-12-12", "open",
    "Pan-India express logistics and warehousing player serving e-commerce and industrial clients.", "https://example.com/nexa-logistics", "Bigshare Services"],
  ["BrightPay Fintech", "brightpay-fintech", "mainboard", "Fintech", "trending", 340, 358, 41, 1450, "2026-12-03", "2026-12-05", "2026-12-10", "2026-12-12", "open",
    "Payment gateway and merchant solutions provider processing over ₹90,000 Cr annually.", "https://example.com/brightpay", "Link Intime India"],
  ["GreenLeaf Agro", "greenleaf-agro", "sme", "Agriculture", "value", 68, 72, 200, 36, "2026-12-04", "2026-12-06", "2026-12-11", "2026-12-15", "open",
    "Agri-produce processor and exporter focused on dehydrated vegetables and spices.", "https://example.com/greenleaf-agro", "KFin Technologies"],
  ["CloudNest Digital", "cloudnest-digital", "mainboard", "IT Services", "tech", 155, 163, 90, 380, "2026-12-05", "2026-12-09", "2026-12-14", "2026-12-17", "open",
    "Cloud migration and managed services company with 300+ enterprise customers.", "https://example.com/cloudnest", "Bigshare Services"],
  // Recently closed (allotment phase)
  ["Sharma Energy", "sharma-energy", "mainboard", "Power", null, 165, 180, 83, 540, "2026-11-24", "2026-11-26", "2026-11-28", "2026-12-02", "listed",
    "Independent power producer with 1.2 GW of operating renewable capacity.", "https://example.com/sharma-energy", "KFin Technologies"],
  ["City Infra", "city-infra", "mainboard", "Infrastructure", null, 132, 145, 103, 410, "2026-11-23", "2026-11-25", "2026-11-27", "2026-12-01", "listed",
    "Urban infrastructure EPC contractor with roads, water and metro packages.", "https://example.com/city-infra", "Link Intime India"],
  ["Skyline Tiles Ltd.", "skyline-tiles", "mainboard", "Building Materials", null, 106, 112, 133, 260, "2026-11-20", "2026-11-24", "2026-11-26", "2026-11-28", "listed",
    "Ceramic and vitrified tile manufacturer with two plants in Gujarat.", "https://example.com/skyline-tiles", "Bigshare Services"],
  ["PureDairy Organics", "puredairy-organics", "mainboard", "FMCG", null, 80, 84, 178, 220, "2026-11-19", "2026-11-23", "2026-11-25", "2026-11-27", "listed",
    "Organic dairy and value-added milk products brand.", "https://example.com/puredairy", "KFin Technologies"],
  ["VoltEdge Mobility", "voltedge-mobility", "mainboard", "EV Components", null, 188, 198, 75, 610, "2026-11-18", "2026-11-22", "2026-11-24", "2026-11-26", "listed",
    "EV powertrain and battery management systems supplier.", "https://example.com/voltedge", "Link Intime India"],
  ["Mehta Jewels Co.", "mehta-jewels", "mainboard", "Jewellery", null, 138, 145, 103, 190, "2026-11-17", "2026-11-21", "2026-11-23", "2026-11-25", "listed",
    "Gold and diamond jewellery retailer with 28 stores in west India.", "https://example.com/mehta-jewels", "Bigshare Services"],
  ["FreshKart Retail", "freshkart-retail", "sme", "Retail", null, 72, 76, 197, 62, "2026-11-14", "2026-11-18", "2026-11-20", "2026-11-22", "listed",
    "Grocery and fresh-produce retail chain across tier-2 cities.", "https://example.com/freshkart", "KFin Technologies"],
  // Upcoming
  ["Riverline Infra", "riverline-infra", "mainboard", "Infrastructure", null, 180, 190, 78, 420, "2026-12-09", "2026-12-11", "2026-12-16", "2026-12-19", "upcoming",
    "Road & EPC orders in 4 states. Issue size approx. ₹420 Cr.", "https://example.com/riverline", "Link Intime India"],
  ["Aroma Home Care", "aroma-home-care", "sme", "Consumer", null, 88, 92, 160, 44, "2026-12-10", "2026-12-12", "2026-12-17", "2026-12-20", "upcoming",
    "D2C cleaning & care brand with 1,200+ retail touchpoints.", "https://example.com/aroma", "KFin Technologies"],
  ["Orbit Precision Parts", "orbit-precision-parts", "mainboard", "Auto Components", null, 265, 279, 53, 480, "2026-12-11", "2026-12-15", "2026-12-18", "2026-12-22", "upcoming",
    "Auto & defence components. Strong export mix.", "https://example.com/orbit", "Bigshare Services"],
];

const ipoIds = {};
for (const [name, slug, cat, industry, tag, pmin, pmax, lot, issue, open, close, allot, list, status, about, website, reg] of ipos) {
  const [r] = await conn.query(
    `INSERT INTO ipos (name, slug, category, industry, tag, price_min, price_max, lot_size, issue_size_cr,
       open_date, close_date, allotment_date, listing_date, status, about, website, registrar,
       drhp_filed, watchlist)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    [name, slug, cat, industry, tag, pmin, pmax, lot, issue, open, close, allot, list, status, about, website, reg,
     status === "upcoming" && name === "Riverline Infra" ? 1 : 0,
     status === "upcoming" && name === "Orbit Precision Parts" ? 1 : 0]
  );
  ipoIds[slug] = r.insertId;
}
console.log("ipos: 16 seeded");

// ---- GMP ----
const gmps = [
  ["brightpay-fintech", 52, 14.5, "up"],
  ["nexa-logistics-co", 31, 14.6, "up"],
  ["shine-solar-fab", 28, 22.6, "up"],
  ["cloudnest-digital", 22, 13.5, "stable"],
  ["urban-spice-foods", 14, 14.4, "up"],
  ["greenleaf-agro", 9, 12.5, "down"],
];
for (const [slug, gmp, gain, trend] of gmps) {
  await conn.query(
    "INSERT INTO gmp (ipo_id, gmp, est_listing_gain_pct, trend) VALUES (?,?,?,?)",
    [ipoIds[slug], gmp, gain, trend]
  );
}
console.log("gmp: seeded");

// ---- subscriptions ----
const subs = [
  ["brightpay-fintech", 11.76, 12.4, 9.2, 13.1],
  ["shine-solar-fab", 8.42, 7.1, 10.6, 8.9],
  ["nexa-logistics-co", 6.05, 5.2, 6.8, 6.4],
  ["urban-spice-foods", 4.18, 2.9, 6.1, 3.9],
  ["cloudnest-digital", 3.61, 4.8, 2.9, 3.4],
  ["greenleaf-agro", 2.94, 1.8, 4.2, 2.6],
];
for (const [slug, total, qib, nii, rii] of subs) {
  await conn.query(
    "INSERT INTO subscriptions (ipo_id, total, qib, nii, rii) VALUES (?,?,?,?,?)",
    [ipoIds[slug], total, qib, nii, rii]
  );
}
console.log("subscriptions: seeded");

// ---- performances ----
const perfs = [
  ["sharma-energy", 180, 226, 25.6, 248, 37.8, "2026-12-02"],
  ["city-infra", 145, 176, 21.4, 162, 11.7, "2026-12-01"],
  ["skyline-tiles", 112, 141.2, 26.07, 141.2, 26.07, "2026-11-28"],
  ["puredairy-organics", 84, 92.4, 10.0, 92.4, 10.0, "2026-11-27"],
  ["voltedge-mobility", 198, 187.1, -5.51, 165, -16.7, "2026-11-26"],
  ["mehta-jewels", 145, 176.8, 21.93, 176.8, 21.93, "2026-11-25"],
  ["freshkart-retail", 76, 81.3, 6.97, 81.3, 6.97, "2026-11-22"],
];
for (const [slug, ip, lp, lg, cp, gi, listed] of perfs) {
  await conn.query(
    "INSERT INTO performances (ipo_id, issue_price, listing_price, listing_gain_pct, current_price, gain_from_issue_pct, listed_on) VALUES (?,?,?,?,?,?,?)",
    [ipoIds[slug], ip, lp, lg, cp, gi, listed]
  );
}
console.log("performances: seeded");

// ---- calendar events ----
const evs = [];
const addEv = (slug, date, type) => evs.push([ipoIds[slug], date, type]);
for (const [slug, open, close, allot, list] of [
  ["shine-solar-fab", "2026-12-02", "2026-12-04", "2026-12-09", "2026-12-11"],
  ["urban-spice-foods", "2026-12-02", "2026-12-04", "2026-12-09", "2026-12-11"],
  ["nexa-logistics-co", "2026-12-03", "2026-12-05", "2026-12-10", "2026-12-12"],
  ["brightpay-fintech", "2026-12-03", "2026-12-05", "2026-12-10", "2026-12-12"],
  ["greenleaf-agro", "2026-12-04", "2026-12-06", "2026-12-11", "2026-12-15"],
  ["cloudnest-digital", "2026-12-05", "2026-12-09", "2026-12-14", "2026-12-17"],
  ["riverline-infra", "2026-12-09", "2026-12-11", "2026-12-16", "2026-12-19"],
  ["aroma-home-care", "2026-12-10", "2026-12-12", "2026-12-17", "2026-12-20"],
  ["orbit-precision-parts", "2026-12-11", "2026-12-15", "2026-12-18", "2026-12-22"],
]) {
  addEv(slug, open, "open"); addEv(slug, close, "close");
  addEv(slug, allot, "allotment"); addEv(slug, list, "listing");
}
// recent listed/closed events (Nov–Dec)
for (const [slug, allot, list] of [
  ["sharma-energy", "2026-11-28", "2026-12-02"],
  ["city-infra", "2026-11-27", "2026-12-01"],
  ["skyline-tiles", "2026-11-26", "2026-11-28"],
  ["puredairy-organics", "2026-11-25", "2026-11-27"],
  ["voltedge-mobility", "2026-11-24", "2026-11-26"],
  ["mehta-jewels", "2026-11-23", "2026-11-25"],
  ["freshkart-retail", "2026-11-20", "2026-11-22"],
]) {
  addEv(slug, allot, "allotment"); addEv(slug, list, "listing");
}
for (const e of evs) {
  await conn.query(
    "INSERT INTO events (ipo_id, event_date, event_type) VALUES (?,?,?) ON DUPLICATE KEY UPDATE event_type = event_type",
    e
  );
}
console.log("events: seeded");

// ---- allotment timelines ----
const steps = [
  [1, "Basis of Allotment", "Allotment ka base decide hota hai"],
  [2, "Refunds", "Non-allotted amount unblock hota hai"],
  [3, "Demat Credit", "Allotted shares demat me aate hain"],
  [4, "Listing", "Shares exchange par list hote hain"],
];
for (const slug of ["sharma-energy", "city-infra", "skyline-tiles"]) {
  for (const [no, name, desc] of steps) {
    const done = no <= 2 ? "done" : "pending";
    const doneDate = no <= 2 ? "2026-11-29" : null;
    await conn.query(
      "INSERT INTO timelines (ipo_id, step_no, step_name, step_desc, step_status, done_date) VALUES (?,?,?,?,?,?)",
      [ipoIds[slug], no, name, desc, done, doneDate]
    );
  }
}
console.log("timelines: seeded");

// ---- news ----
const news = [
  ["ipo", "December IPO calendar gets busier: six issues line up in one week",
    "december-ipo-calendar-gets-busier-six-issues-line-up-in-one-week",
    "Mainboard and SME issues are crowding the first two weeks. Here is how to read price bands, lot sizes and GMP without rushing.",
    "December has started with six IPOs opening in the first week alone — four on the mainboard and two on the SME segment. That means more choices, but also more homework. Before applying, check the price band, lot size and minimum investment. Then compare the GMP trend with the subscription numbers. A high GMP with weak fundamentals can still disappoint on listing day.\n\nThe busiest window is 02–05 December, when four issues overlap. If you have a limited budget, prioritise the issue with the strongest anchor book, better financials and a reasonable valuation — not just the loudest grey market premium.",
    null, "2026-12-02 09:42:00"],
  ["finance", "New IPO application rules: what first-time applicants should check",
    "new-ipo-application-rules-what-first-time-applicants-should-check",
    "Small changes in mandate, cut-off price and lot selection can decide whether an application goes through. A short checklist before you tap apply.",
    "For first-time applicants, the application flow has a few checkpoints that decide success. First, verify that your UPI mandate is approved before the window closes — an unapproved mandate means a rejected application even if you filled everything else correctly. Second, choose cut-off price if you want the maximum chance of allotment in the retail category; bidding below the final price band can disqualify your bid.\n\nThird, stick to one application per PAN across all categories. Multiple applications under the same PAN lead to rejection. Finally, keep your application number safe — you will need it for allotment checks after the basis of allotment is finalised.",
    null, "2026-12-02 08:15:00"],
  ["ipo", "GMP up, subscription flat — what should a first-time applicant check?",
    "gmp-up-subscription-flat-what-should-a-first-time-applicant-check",
    "Grey market premium is only one signal. Lot, issue size, anchor interest and business basics matter just as much.",
    "A rising GMP with flat subscription numbers is one of the trickiest signals to read. It can mean the grey market is pricing in demand that institutional investors have not yet shown — or it can simply be a thin market moving on small volumes.\n\nBefore applying, look at the retail portion and how fast it is filling up. Check the anchor book: strong anchor participation usually means institutions have done deeper due diligence. Finally, go back to basics — revenue growth, margins, debt and the purpose of the issue. GMP is a mood indicator, not a valuation certificate.",
    null, "2026-12-01 18:10:00"],
  ["finance", "How to read a prospectus without getting lost in jargon",
    "how-to-read-a-prospectus-without-getting-lost-in-jargon",
    "Start with business, risks, use of funds and financials. The rest is detail — this order keeps the big picture clear.",
    "A red herring prospectus runs into hundreds of pages, but you only need to read four parts in order. Start with the business section: what the company sells, who its customers are, and where it earns its money. Then read the risk factors — every IPO has them, and the serious ones sit near the top.\n\nNext, check the objects of the issue: how much money goes to growth, how much to debt repayment, and how much to selling shareholders. Finally, scan three years of financials — revenue, profit and cash flow. Read in this order and the rest of the document becomes optional detail.",
    null, "2026-12-01 11:25:00"],
];
for (const [cat, title, slug, excerpt, content, img, published] of news) {
  await conn.query(
    "INSERT INTO news (category, title, slug, excerpt, content, image_url, published_at, status) VALUES (?,?,?,?,?,?,?,1)",
    [cat, title, slug, excerpt, content, img, published]
  );
}
console.log("news: 4 seeded");

// ---- podcasts ----
const pods = [
  [12, "IPO SURE Ep 12 - Is Hafte Ke IPO Samjho",
    "Is hafte ke open IPOs, GMP aur allotment ko simple bhasha me samjha gaya hai.",
    18, "2026-12-02", "Beginners ke liye", "Aarav Mehta", 1],
  [11, "Ep 11 — Allotment ka full process, step by step",
    "Basis of allotment se lekar demat credit tak — allotment ka poora process simple steps me.",
    14, "2026-11-28", "Allotment", "Aarav Mehta", 0],
  [10, "Ep 10 — GMP ko kaise padhein, bina overreact kiye",
    "Grey market premium kya batata hai aur kya nahi — ek balanced nazariya.",
    16, "2026-11-21", "GMP", "Aarav Mehta", 0],
  [9, "Ep 09 — SME vs Mainboard: kya farak hai?",
    "Dono segments ka farak — lot size, risk aur listing behaviour.",
    12, "2026-11-14", "Basics", "Aarav Mehta", 0],
];
for (const [no, title, desc, dur, date, cat, host, featured] of pods) {
  await conn.query(
    "INSERT INTO podcasts (episode_no, title, description, duration_min, published_on, category, host, featured, status) VALUES (?,?,?,?,?,?,?,?,1)",
    [no, title, desc, dur, date, cat, host, featured]
  );
}
console.log("podcasts: 4 seeded");

// ---- faqs ----
const faqs = [
  ["IPO me apply kaise karte hain?",
    "UPI ya ASBA se apply hota hai. Price band ke andar apni bid, lot size aur cut-off price choose karein. Mandate approve karna zaroori hota hai, warna application reject ho sakti hai."],
  ["GMP kya hota hai aur kya yeh guaranteed profit hai?",
    "GMP (Grey Market Premium) woh premium hai jis par shares listing se pehle grey market me trade hote hain. Yeh sirf mood ka indicator hai — guaranteed profit nahi. Listing price GMP se upar ya neeche dono ja sakti hai."],
  ["Lot size ka matlab kya hai?",
    "Lot size shares ki woh minimum ginti hai jo aapko ek application me lena hota hai. Jaise lot size 41 hai toh aap sirf 41 ke multiples me apply kar sakte hain — 41, 82, 123 shares, aadi."],
  ["Allotment nahi mila toh paisa kab wapas aata hai?",
    "Basis of allotment ke baad, non-allotted applicants ka amount 1-2 working days ke andar unblock/refund ho jaata hai. Timeline har IPO ke RHP me mention hota hai."],
  ["Mainboard aur SME IPO me kya farak hai?",
    "Mainboard IPO NSE/BSE ke main segment me list hote hain aur minimum lot size generally ₹10,000–₹15,000 ka hota hai. SME IPO chhoti companies ke liye hote hain jinka minimum investment ₹1 lakh+ hota hai aur risk bhi zyada hota hai."],
];
let order = 0;
for (const [q, a] of faqs) {
  await conn.query(
    "INSERT INTO faqs (question, answer, sort_order, status) VALUES (?,?,?,1)",
    [q, a, order++]
  );
}
console.log("faqs: 5 seeded");

// ---- glossary ----
const gloss = [
  ["GMP (Grey Market Premium)", "gmp-grey-market-premium", "Woh premium jis par IPO ke shares listing se pehle unofficial grey market me trade hote hain."],
  ["Price Band", "price-band", "Woh range jiske andar aap IPO me bid kar sakte hain — jaise ₹340 – ₹358."],
  ["Lot Size", "lot-size", "Minimum shares jo ek application me lene hote hain."],
  ["Cut-off Price", "cut-off-price", "Highest price band par bid karna — retail investors ke liye allotment ka best chance."],
  ["Allotment", "allotment", "IPO me apply kiye gaye shares ka milna ya na milna — basis of allotment ke baad final hota hai."],
  ["Listing", "listing", "Shares ka stock exchange par pehli baar trade hona — listing price issue price se upar ya neeche ho sakti hai."],
  ["Issue Size", "issue-size", "IPO me company kitna paisa utha rahi hai — fresh issue + offer for sale milakar."],
  ["ASBA", "asba", "Application Supported by Blocked Amount — aapka paisa bank me block rehta hai, cut nahi hota."],
  ["UPI Mandate", "upi-mandate", "UPI se apply karne par bank se payment block karne ki approval — bina iske application complete nahi hoti."],
  ["RII", "rii", "Retail Individual Investor — ₹2 lakh tak apply karne wale individual investors."],
  ["QIB", "qib", "Qualified Institutional Buyer — mutual funds, banks, insurance companies jaise bade institutions."],
  ["NII", "nii", "Non-Institutional Investor — ₹2 lakh se zyada apply karne wale investors (HNI)."],
  ["Basis of Allotment", "basis-of-allotment", "Woh process jisme decide hota hai kis applicant ko kitne shares milenge."],
  ["DRHP", "drhp", "Draft Red Herring Prospectus — SEBI ke paas file kiya gaya draft document jo IPO details batata hai."],
];
order = 0;
for (const [term, slug, def] of gloss) {
  await conn.query(
    "INSERT INTO glossary (term, slug, definition, sort_order, status) VALUES (?,?,?,?,1)",
    [term, slug, def, order++]
  );
}
console.log("glossary: 14 seeded");

// ---- learn ----
const learn = [
  ["basics", "IPO me apply kaise karein — step by step", "ipo-me-apply-kaise-karein-step-by-step",
    "IPO me apply karna simple hai agar steps sahi order me kiye jayein.\n\n**Step 1 — Demat account:** IPO shares demat account me aate hain, isliye active demat account zaroori hai.\n\n**Step 2 — Application:** Apne broker ke app ya bank ke ASBA portal se IPO chunein. Price band ke andar bid amount daalein. Retail investors ke liye cut-off price best option hai.\n\n**Step 3 — UPI Mandate:** UPI se apply karne par mandate approval aayega — use approve karna zaroori hai.\n\n**Step 4 — Allotment:** Basis of allotment ke baad status check karein. Allotment milne par shares demat me aate hain, nahi milne par paisa unblock ho jaata hai.\n\n**Step 5 — Listing:** Listing day par shares exchange par trade hote hain."],
  ["basics", "Mainboard vs SME IPO — kya farak hai?", "mainboard-vs-sme-ipo-kya-farak-hai",
    "Mainboard aur SME IPO dono company ke liye paisa uthane ke raste hain, lekin rules alag hain.\n\n**Mainboard IPO:** NSE/BSE ke main segment me list hota hai. Company ka size bada hota hai, reporting zyada strict hoti hai. Retail investors ke liye minimum lot size ₹10,000–₹15,000 ke around hota hai.\n\n**SME IPO:** Chhoti companies ke liye alag platform hai. Minimum investment zyada hota hai (₹1 lakh+). Liquidity kam ho sakti hai aur price swings zyada hote hain — risk bhi zyada hota hai.\n\nPehli baar invest karne walon ke liye mainboard IPO comparatively safer shuruaat hai."],
  ["basics", "Allotment process samjhein — basis se listing tak", "allotment-process-samjhein-basis-se-listing-tak",
    "IPO band hone ke baad allotment ka process shuru hota hai.\n\n**1. Basis of Allotment:** Registrar decide karta hai kis applicant ko kitne shares milenge. Zyada subscription par retail category me lucky draw hota hai.\n\n**2. Refunds / Unblock:** Jinhe allotment nahi mila unka paisa 1-2 din me wapas/unblock ho jaata hai.\n\n**3. Demat Credit:** Allotted shares demat account me credit hote hain — listing se 1 din pehle tak.\n\n**4. Listing:** Shares stock exchange par list hote hain aur trading shuru hoti hai."],
  ["gmp-guide", "GMP kya hota hai?", "gmp-kya-hota-hai",
    "GMP (Grey Market Premium) woh premium hai jis par IPO ke shares listing se pehle unofficial grey market me trade hote hain.\n\n**Formula:** Expected listing price ≈ Issue price + GMP.\n\nJaise issue price ₹340 hai aur GMP ₹52 hai, toh grey market ₹392 ki listing expect karta hai — lagbhag +15% gain.\n\nYaad rakhein: grey market kisi exchange par registered nahi hota. Yeh sirf trader sentiment ka signal hai, guarantee nahi."],
  ["gmp-guide", "GMP ko kaise padhein — bina overreact kiye", "gmp-ko-kaise-padhein-bina-overreact-kiye",
    "GMP ek hi din me kai baar badal sakta hai, isliye us par turant react karna galat hai.\n\n**Trend dekhein:** GMP stable hai ya gir raha hai? Falling GMP kamzor demand ka signal ho sakta hai.\n\n**Subscription se milayein:** GMP high + subscription high = strong interest. GMP high + subscription flat = dhyan se dekhein.\n\n**Business pe focus:** GMP sirf mood indicator hai. Company ka business, financials aur valuation asli faisla karne wale factors hain.\n\n**Golden rule:** Sirf GMP ke basis par kabhi bhi IPO me apply na karein."],
];
order = 0;
for (const [type, title, slug, content] of learn) {
  await conn.query(
    "INSERT INTO learn (type, title, slug, content, sort_order, status) VALUES (?,?,?,?,?,1)",
    [type, title, slug, content, order++]
  );
}
console.log("learn: 5 seeded");

await conn.end();
console.log("\nSeed complete. Admin login: /admin  (superadmin@iposure.com / Superadmin@123)");
