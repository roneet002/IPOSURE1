// MoneyNaama — database seed (dev)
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
  port: Number(process.env.DB_PORT || 3307),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "iposure1",
  charset: "utf8mb4",
});

console.log("Connected. Seeding iposure1 database (MoneyNaama)...");

/** Date string relative to today, so sections always render correctly. */
function dstr(offsetDays) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// ---- wipe (FK-safe order) ----
for (const t of ["subscriptions","performances","events","timelines","news","podcasts","faqs","glossary","learn","subscribers","ipos","users","settings"]) {
  await conn.query(`DELETE FROM ${t}`);
}
await conn.query("ALTER TABLE ipos AUTO_INCREMENT = 1");
await conn.query("ALTER TABLE users AUTO_INCREMENT = 1");

// ---- users ----
const users = [
  { name: "Super Admin", email: "superadmin@moneynaama.com", role: "superadmin", pass: "Superadmin@123" },
  { name: "Site Admin", email: "admin@moneynaama.com", role: "admin", pass: "Admin@123" },
  { name: "Content Editor", email: "editor@moneynaama.com", role: "editor", pass: "Editor@123" },
];
for (const u of users) {
  const hash = await bcrypt.hash(u.pass, 10);
  await conn.query(
    "INSERT INTO users (name, email, password_hash, role) VALUES (?,?,?,?)",
    [u.name, u.email, hash, u.role]
  );
}
console.log("users: 3 seeded (superadmin@moneynaama.com / admin@moneynaama.com / editor@moneynaama.com)");

// ---- settings ----
const settings = [
  ["site_name", "MoneyNaama"],
  ["tagline", "IPO • NEWS • LISTING"],
  ["hero_eyebrow.en", "IPO • NEWS • LISTING — SIMPLIFIED"],
  ["hero_eyebrow.hi", "IPO • न्यूज़ • लिस्टिंग — सरल भाषा में"],
  ["hero_title.en", "Har IPO, ek saaf-saaf page."],
  ["hero_title.hi", "हर IPO, एक साफ-साफ पेज।"],
  ["hero_subtitle.en", "MoneyNaama par open IPOs, upcoming issues aur listing performance — calm layout me, taaki aap bina noise ke decide kar sakein."],
  ["hero_subtitle.hi", "MoneyNaama पर ओपन IPO, आने वाले इश्यू और लिस्टिंग परफॉर्मेंस — शांत लेआउट में, ताकि आप बिना शोर के फैसला कर सकें।"],
  ["hero_cta_primary.en", "Explore Open IPOs"],
  ["hero_cta_primary.hi", "ओपन IPO देखें"],
  ["hero_cta_secondary.en", "Listing Performance"],
  ["hero_cta_secondary.hi", "लिस्टिंग परफॉर्मेंस"],
  ["announcement_bar", ""],
  ["footer_about.en", "MoneyNaama — IPO aur listing ki simple, honest jaankari. Har IPO ka ek saaf-saaf page."],
  ["footer_about.hi", "MoneyNaama — IPO और लिस्टिंग की सरल, ईमानदार जानकारी। हर IPO का एक साफ-साफ पेज।"],
  ["newsletter_title.en", "Daily IPO alert chahiye?"],
  ["newsletter_title.hi", "रोज़ाना IPO अलर्ट चाहिए?"],
  ["newsletter_subtitle.en", "Har subah open IPOs ka short summary — bina spam ke."],
  ["newsletter_subtitle.hi", "हर सुबह ओपन IPO का छोटा सारांश — बिना स्पैम के।"],
  ["contact_email", "hello@moneynaama.com"],
  ["contact_phone", ""],
  ["contact_address", ""],
  // Placeholder brand handles — Admin → Settings → `socials` me apne real URLs daal dein.
  ["socials", JSON.stringify({
    x: "https://x.com/moneynaama",
    youtube: "https://www.youtube.com/@moneynaama",
    instagram: "https://www.instagram.com/moneynaama",
    facebook: "https://www.facebook.com/moneynaama",
    linkedin: "https://www.linkedin.com/company/moneynaama",
    telegram: "https://t.me/moneynaama",
    whatsapp: "",
  })],
  ["disclaimer.en", "Disclaimer: MoneyNaama ke data sirf jaankari ke liye hain — yeh investment advice nahi hai. Invest karne se pehle RHP/prospectus padhein."],
  ["disclaimer.hi", "अस्वीकरण: MoneyNaama का डेटा केवल जानकारी के लिए है — यह निवेश सलाह नहीं है। निवेश से पहले RHP/प्रॉस्पेक्टस पढ़ें।"],
  ["seo_title.en", "MoneyNaama — Mainboard IPO List, Subscription, Allotment & Listing Performance"],
  ["seo_title.hi", "MoneyNaama — मेनबोर्ड IPO लिस्ट, सब्सक्रिप्शन, अलॉटमेंट और लिस्टिंग परफॉर्मेंस"],
  ["seo_description.en", "MoneyNaama brings every Mainboard IPO on one clean page — open issues, upcoming IPOs, subscription status, allotment, calendar and listing performance."],
  ["seo_description.hi", "MoneyNaama हर मेनबोर्ड IPO को एक साफ पेज पर लाता है — ओपन इश्यू, अपकमिंग IPO, सब्सक्रिप्शन स्टेटस, अलॉटमेंट, कैलेंडर और लिस्टिंग परफॉर्मेंस।"],
];
for (const [k, v] of settings) {
  await conn.query("INSERT INTO settings (skey, sval) VALUES (?,?)", [k, v]);
}
console.log("settings: seeded");

// ---- IPOs ----
// Fictional companies + fictional registrars. Dates are relative to today (dstr).
const REG_A = "Meridian Registrar Services";
const REG_B = "EquityLine Registrars";
const REG_C = "Corpus Registry Ltd";

// slug -> date offsets [open, close, allotment, listing]
const ipoDates = {
  // Open now
  "shine-solar-fab":       { open: dstr(-3), close: dstr(-1), allot: dstr(4),  list: dstr(6) },
  "urban-spice-foods":     { open: dstr(-3), close: dstr(-1), allot: dstr(4),  list: dstr(6) },
  "nexa-logistics-co":     { open: dstr(-2), close: dstr(0),  allot: dstr(5),  list: dstr(7) },
  "brightpay-fintech":     { open: dstr(-2), close: dstr(0),  allot: dstr(5),  list: dstr(7) },
  "greenleaf-agro":        { open: dstr(-1), close: dstr(1),  allot: dstr(6),  list: dstr(10) },
  "cloudnest-digital":     { open: dstr(0),  close: dstr(4),  allot: dstr(9),  list: dstr(12) },
  // Listed (recent performance)
  "sharma-energy":         { open: dstr(-14), close: dstr(-12), allot: dstr(-10), list: dstr(-8) },
  "city-infra":            { open: dstr(-15), close: dstr(-13), allot: dstr(-11), list: dstr(-9) },
  "skyline-tiles":         { open: dstr(-18), close: dstr(-14), allot: dstr(-12), list: dstr(-10) },
  "puredairy-organics":    { open: dstr(-19), close: dstr(-15), allot: dstr(-13), list: dstr(-11) },
  "voltedge-mobility":     { open: dstr(-20), close: dstr(-16), allot: dstr(-14), list: dstr(-12) },
  "mehta-jewels":          { open: dstr(-21), close: dstr(-17), allot: dstr(-15), list: dstr(-13) },
  "freshkart-retail":      { open: dstr(-24), close: dstr(-20), allot: dstr(-18), list: dstr(-16) },
  // Upcoming
  "riverline-infra":       { open: dstr(5), close: dstr(7),  allot: dstr(12), list: dstr(15) },
  "aroma-home-care":       { open: dstr(6), close: dstr(8),  allot: dstr(13), list: dstr(16) },
  "orbit-precision-parts": { open: dstr(7), close: dstr(11), allot: dstr(14), list: dstr(18) },
};

// [name, slug, cat, industry, tag, priceMin, priceMax, lot, issueCr, status, about, website, registrar]
const ipos = [
  ["Shine Solar Fab", "shine-solar-fab", "mainboard", "Solar", "hot", 118, 124, 120, 210, "open",
    "Solar module manufacturer with an order book of 1.4 GW across utility and rooftop segments.", "https://example.com/shine-solar", REG_A],
  ["Urban Spice Foods", "urban-spice-foods", "sme", "FMCG", "new", 92, 97, 150, 48, "open",
    "Packaged spices and ready-to-cook mixes brand with a strong north-India retail network.", "https://example.com/urban-spice", REG_B],
  ["Nexa Logistics Co.", "nexa-logistics-co", "mainboard", "Logistics", "hot", 201, 212, 70, 620, "open",
    "Pan-India express logistics and warehousing player serving e-commerce and industrial clients.", "https://example.com/nexa-logistics", REG_C],
  ["BrightPay Fintech", "brightpay-fintech", "mainboard", "Fintech", "trending", 340, 358, 41, 1450, "open",
    "Payment gateway and merchant solutions provider processing over ₹90,000 Cr annually.", "https://example.com/brightpay", REG_B],
  ["GreenLeaf Agro", "greenleaf-agro", "sme", "Agriculture", "value", 68, 72, 200, 36, "open",
    "Agri-produce processor and exporter focused on dehydrated vegetables and spices.", "https://example.com/greenleaf-agro", REG_A],
  ["CloudNest Digital", "cloudnest-digital", "mainboard", "IT Services", "tech", 155, 163, 90, 380, "open",
    "Cloud migration and managed services company with 300+ enterprise customers.", "https://example.com/cloudnest", REG_C],
  ["Sharma Energy", "sharma-energy", "mainboard", "Power", null, 165, 180, 83, 540, "listed",
    "Independent power producer with 1.2 GW of operating renewable capacity.", "https://example.com/sharma-energy", REG_A],
  ["City Infra", "city-infra", "mainboard", "Infrastructure", null, 132, 145, 103, 410, "listed",
    "Urban infrastructure EPC contractor with roads, water and metro packages.", "https://example.com/city-infra", REG_B],
  ["Skyline Tiles Ltd.", "skyline-tiles", "mainboard", "Building Materials", null, 106, 112, 133, 260, "listed",
    "Ceramic and vitrified tile manufacturer with two plants in Gujarat.", "https://example.com/skyline-tiles", REG_C],
  ["PureDairy Organics", "puredairy-organics", "mainboard", "FMCG", null, 80, 84, 178, 220, "listed",
    "Organic dairy and value-added milk products brand.", "https://example.com/puredairy", REG_A],
  ["VoltEdge Mobility", "voltedge-mobility", "mainboard", "EV Components", null, 188, 198, 75, 610, "listed",
    "EV powertrain and battery management systems supplier.", "https://example.com/voltedge", REG_B],
  ["Mehta Jewels Co.", "mehta-jewels", "mainboard", "Jewellery", null, 138, 145, 103, 190, "listed",
    "Gold and diamond jewellery retailer with 28 stores in west India.", "https://example.com/mehta-jewels", REG_C],
  ["FreshKart Retail", "freshkart-retail", "sme", "Retail", null, 72, 76, 197, 62, "listed",
    "Grocery and fresh-produce retail chain across tier-2 cities.", "https://example.com/freshkart", REG_A],
  ["Riverline Infra", "riverline-infra", "mainboard", "Infrastructure", null, 180, 190, 78, 420, "upcoming",
    "Road & EPC orders in 4 states. Issue size approx. ₹420 Cr.", "https://example.com/riverline", REG_B],
  ["Aroma Home Care", "aroma-home-care", "sme", "Consumer", null, 88, 92, 160, 44, "upcoming",
    "D2C cleaning & care brand with 1,200+ retail touchpoints.", "https://example.com/aroma", REG_A],
  ["Orbit Precision Parts", "orbit-precision-parts", "mainboard", "Auto Components", null, 265, 279, 53, 480, "upcoming",
    "Auto & defence components. Strong export mix.", "https://example.com/orbit", REG_C],
];

const ipoIds = {};
const { deepdiveRows } = await import("./deepdive-data.mjs");
for (const [name, slug, cat, industry, tag, pmin, pmax, lot, issue, status, about, website, reg] of ipos) {
  const d = ipoDates[slug];
  const dd = deepdiveRows(slug);
  const [r] = await conn.query(
    `INSERT INTO ipos (name, slug, category, industry, tag, price_min, price_max, lot_size, issue_size_cr,
       open_date, close_date, allotment_date, listing_date, status, about, website, registrar,
       drhp_filed, watchlist,
       promoter_pre, promoter_post, fresh_issue_cr, ofs_cr, revenue_cr, profit_cr, pe_ratio, rating, strengths, risks)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    [name, slug, cat, industry, tag, pmin, pmax, lot, issue, d.open, d.close, d.allot, d.list, status, about, website, reg,
     slug === "riverline-infra" || slug === "orbit-precision-parts" ? 1 : 0,
     slug === "orbit-precision-parts" ? 1 : 0,
     dd?.promoter_pre ?? null, dd?.promoter_post ?? null, dd?.fresh_issue_cr ?? null, dd?.ofs_cr ?? null,
     dd?.revenue_cr ?? null, dd?.profit_cr ?? null, dd?.pe_ratio ?? null, dd?.rating ?? null,
     dd?.strengths ?? null, dd?.risks ?? null]
  );
  ipoIds[slug] = r.insertId;
}
console.log("ipos: 16 seeded (relative dates)");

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

// ---- ipos.detail_json (detail-page blocks; same generator as the migration SQL) ----
const { buildDetail, selectPeers } = await import("./ipo-detail-data.mjs");
{
  const [all] = await conn.query(
    `SELECT i.*, s.total AS sub_total, s.qib AS sub_qib, s.nii AS sub_nii, s.rii AS sub_rii
     FROM ipos i LEFT JOIN subscriptions s ON s.ipo_id = i.id ORDER BY i.id`
  );
  for (const r of all) {
    // same sector -> adjacent sector ordering, shared with the Hostinger migration script
    const peers = selectPeers(all, r);
    const detail = buildDetail(
      { ...r, price_min: Number(r.price_min ?? 0), price_max: Number(r.price_max ?? 0) },
      peers,
      { total: r.sub_total, qib: r.sub_qib, nii: r.sub_nii, rii: r.sub_rii }
    );
    await conn.query("UPDATE ipos SET detail_json=? WHERE id=?", [JSON.stringify(detail), r.id]);
  }
  console.log(`ipos.detail_json: ${all.length} rows generated`);
}

// ---- performances ----
const perfs = [
  ["sharma-energy", 180, 226, 25.6, 248, 37.8],
  ["city-infra", 145, 176, 21.4, 162, 11.7],
  ["skyline-tiles", 112, 141.2, 26.07, 141.2, 26.07],
  ["puredairy-organics", 84, 92.4, 10.0, 92.4, 10.0],
  ["voltedge-mobility", 198, 187.1, -5.51, 165, -16.7],
  ["mehta-jewels", 145, 176.8, 21.93, 176.8, 21.93],
  ["freshkart-retail", 76, 81.3, 6.97, 81.3, 6.97],
];
for (const [slug, ip, lp, lg, cp, gi] of perfs) {
  await conn.query(
    "INSERT INTO performances (ipo_id, issue_price, listing_price, listing_gain_pct, current_price, gain_from_issue_pct, listed_on) VALUES (?,?,?,?,?,?,?)",
    [ipoIds[slug], ip, lp, lg, cp, gi, ipoDates[slug].list]
  );
}
console.log("performances: seeded");

// ---- calendar events ----
const evs = [];
for (const [slug, d] of Object.entries(ipoDates)) {
  evs.push([ipoIds[slug], d.open, "open"]);
  evs.push([ipoIds[slug], d.close, "close"]);
  evs.push([ipoIds[slug], d.allot, "allotment"]);
  evs.push([ipoIds[slug], d.list, "listing"]);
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
    await conn.query(
      "INSERT INTO timelines (ipo_id, step_no, step_name, step_desc, step_status, done_date) VALUES (?,?,?,?,?,?)",
      [ipoIds[slug], no, name, desc, "done", ipoDates[slug].allot]
    );
  }
}
console.log("timelines: seeded");

// ---- news ----
const news = [
  ["ipo", "IPO calendar gets busier: six issues line up in one week",
    "ipo-calendar-gets-busier-six-issues-line-up-in-one-week",
    "Mainboard and SME issues are crowding the next two weeks. Here is how to read price bands, lot sizes and subscription data without rushing.",
    "The primary market has kicked into high gear with six IPOs opening within the same week — four on the mainboard and two on the SME segment. That means more choices, but also more homework. Before applying, check the price band, lot size and minimum investment. Then compare the subscription numbers across categories.\n\nIf you have a limited budget, prioritise the issue with the strongest anchor book, better financials and a reasonable valuation. Watch how the QIB portion fills up — institutional demand is often the most reliable signal of how an issue is being received.",
    null, `${dstr(-2)} 09:42:00`],
  ["finance", "New IPO application rules: what first-time applicants should check",
    "new-ipo-application-rules-what-first-time-applicants-should-check",
    "Small changes in mandate, cut-off price and lot selection can decide whether an application goes through. A short checklist before you tap apply.",
    "For first-time applicants, the application flow has a few checkpoints that decide success. First, verify that your UPI mandate is approved before the window closes — an unapproved mandate means a rejected application even if you filled everything else correctly. Second, choose cut-off price if you want the maximum chance of allotment in the retail category; bidding below the final price band can disqualify your bid.\n\nThird, stick to one application per PAN across all categories. Multiple applications under the same PAN lead to rejection. Finally, keep your application number safe — you will need it for allotment checks after the basis of allotment is finalised.",
    null, `${dstr(-2)} 08:15:00`],
  ["ipo", "Subscription numbers: how to read QIB, NII and retail demand",
    "subscription-numbers-how-to-read-qib-nii-and-retail-demand",
    "Subscription data is split across three investor categories. Each one tells a different story about demand — here is how to read them together.",
    "When an IPO's subscription data comes in, it is reported in three buckets: QIB (qualified institutional buyers), NII (non-institutional investors) and RII (retail individual investors). Each bucket behaves differently.\n\nQIB money usually arrives on the last day and reflects deep due diligence — strong QIB numbers are often the most meaningful signal. NII includes high-net-worth applications above ₹2 lakh and can be frothy when markets are hot. Retail numbers show broad participation but can stay flat even in good issues if lot sizes are large.\n\nRead all three together, along with the anchor book, before drawing conclusions from any single category.",
    null, `${dstr(-3)} 18:10:00`],
  ["finance", "How to read a prospectus without getting lost in jargon",
    "how-to-read-a-prospectus-without-getting-lost-in-jargon",
    "Start with business, risks, use of funds and financials. The rest is detail — this order keeps the big picture clear.",
    "A red herring prospectus runs into hundreds of pages, but you only need to read four parts in order. Start with the business section: what the company sells, who its customers are, and where it earns its money. Then read the risk factors — every IPO has them, and the serious ones sit near the top.\n\nNext, check the objects of the issue: how much money goes to growth, how much to debt repayment, and how much to selling shareholders. Finally, scan three years of financials — revenue, profit and cash flow. Read in this order and the rest of the document becomes optional detail.",
    null, `${dstr(-3)} 11:25:00`],
];
for (const [cat, title, slug, excerpt, content, img, published] of news) {
  await conn.query(
    "INSERT INTO news (category, title, slug, excerpt, content, image_url, published_at, status) VALUES (?,?,?,?,?,?,?,1)",
    [cat, title, slug, excerpt, content, img, published]
  );
}
console.log("news: 4 seeded");

// ---- podcasts (YouTube videos + Instagram reels) ----
const yt = [
  [1, "IPO Basics — pehla episode", "https://www.youtube.com/watch?v=JNH-1Mhi_BA"],
  [2, "Allotment ka full process, step by step", "https://www.youtube.com/watch?v=_U9WzMY8wpg"],
  [3, "Subscription numbers kaise padhein", "https://www.youtube.com/watch?v=JKxsJsyEZUY"],
  [4, "Mainboard vs SME — kya farak hai?", "https://www.youtube.com/watch?v=TmbI6SBZIKk"],
  [5, "Prospectus padhna seekho, aasan bhasha me", "https://www.youtube.com/watch?v=XkZ5s0fZwfw"],
  [6, "Listing day par kya hota hai?", "https://www.youtube.com/watch?v=5H4RplBrUoE"],
  [7, "IPO me apply karne se pehle ye check karo", "https://www.youtube.com/watch?v=W8EDu7zwPlQ"],
];
const ig = [
  [8, "Reel — IPO apply karne ka sahi tarika", "https://www.instagram.com/sumitresearchpodcast/reel/DhXdbSgxny1/"],
  [9, "Reel — Lot size kya hota hai?", "https://www.instagram.com/sumitresearchpodcast/reel/DhXA11fRvQd/"],
  [10, "Reel — UPI mandate approve karna mat bhoolna", "https://www.instagram.com/sumitresearchofficial/reel/DhCdilXyl6h/"],
];
let podNo = 0;
for (const [no, title, url] of yt) {
  await conn.query(
    "INSERT INTO podcasts (episode_no, title, description, duration_min, published_on, category, host, youtube_url, featured, status) VALUES (?,?,?,?,?,?,?,?,?,1)",
    [no, title, "YouTube video — MoneyNaama podcast series.", 15, dstr(-1 - podNo * 3), "YouTube", "MoneyNaama", url, podNo === 0 ? 1 : 0]
  );
  podNo++;
}
for (const [no, title, url] of ig) {
  await conn.query(
    "INSERT INTO podcasts (episode_no, title, description, duration_min, published_on, category, host, instagram_url, featured, status) VALUES (?,?,?,?,?,?,?,?,0,1)",
    [no, title, "Instagram reel — MoneyNaama podcast series.", 1, dstr(-1 - podNo), "Instagram", "MoneyNaama", url]
  );
  podNo++;
}
console.log("podcasts: 7 YouTube + 3 Instagram seeded");

// ---- faqs ----
const faqs = [
  ["IPO me apply kaise karte hain?",
    "UPI ya ASBA se apply hota hai. Price band ke andar apni bid, lot size aur cut-off price choose karein. Mandate approve karna zaroori hota hai, warna application reject ho sakti hai."],
  ["Subscription numbers ka matlab kya hota hai?",
    "Subscription number batata hai ki IPO kitni baar subscribe hua — jaise 11.76x ka matlab issue se ~12 guna zyada demand. Yeh QIB, NII aur retail categories me alag-alag report hota hai; teeno ko milakar padhna chahiye."],
  ["Lot size ka matlab kya hai?",
    "Lot size shares ki woh minimum ginti hai jo aapko ek application me lena hota hai. Jaise lot size 41 hai toh aap sirf 41 ke multiples me apply kar sakte hain — 41, 82, 123 shares, aadi."],
  ["Allotment nahi mila toh paisa kab wapas aata hai?",
    "Basis of allotment ke baad, non-allotted applicants ka amount 1-2 working days ke andar unblock/refund ho jaata hai. Timeline har IPO ke RHP me mention hota hai."],
  ["Mainboard aur SME IPO me kya farak hai?",
    "Mainboard IPO NSE/BSE ke main segment me list hote hain aur minimum lot size generally ₹10,000–₹15,000 ka hota hai. SME IPO chhoti companies ke liye hote hain jinka minimum investment ₹1 lakh+ hota hai aur risk bhi zyada hota hai."],
  ["IPO ke liye demat account zaroori hai kya?",
    "Haan. Shares electronic form me allot hote hain, isliye ek demat + trading account hona zaroori hai. Apply karne se pehle account ka KYC complete hona chahiye, warna application reject ho sakti hai."],
  ["Cut-off price ka matlab kya hota hai?",
    "Retail investors ke liye cut-off ka matlab hai ki aap price band ke andar jo bhi final price determine ho, usi par allotment lene ko taiyaar hain. Cut-off chunne par alag se bid price bharna nahi padta."],
  ["Ek application me kitna zyada apply kar sakte hain?",
    "Retail category me ek application me aam taur par ₹2,00,000 tak hi apply kar sakte hain, woh bhi lot ke multiples me. Isse zyada rakhm ke liye alag category (NII/HNI) hoti hai."],
  ["IPO allotment ka basis kya hota hai?",
    "Jab demand issue se zyada ho toh allotment computerised draw ya proportionate basis par hota hai, jo SEBI ke rules ke hisaab se tay hota hai. Basis of allotment har IPO ke RHP me describe kiya jaata hai."],
  ["Listing wale din shares bech sakte hain kya?",
    "Haan. Listing date par allotted shares aapke demat account me aa jaate hain aur aap unhe exchange par trade kar sakte hain. Pehle din price me kaafi volatility ho sakti hai."],
];
let order = 0;
for (const [q, a] of faqs) {
  await conn.query(
    "INSERT INTO faqs (question, answer, sort_order, status) VALUES (?,?,?,1)",
    [q, a, order++]
  );
}
console.log("faqs: 10 seeded");

// ---- glossary (100+ grouped terms — single source: scripts/glossary-terms.mjs) ----
const { glossaryRows } = await import("./glossary-terms.mjs");
const glossRows = glossaryRows();
for (const r of glossRows) {
  await conn.query(
    "INSERT INTO glossary (term, slug, definition, grp, sort_order, status) VALUES (?,?,?,?,?,1)",
    [r.term, r.slug, r.definition, r.grp, r.sort_order]
  );
}
console.log(`glossary: ${glossRows.length} seeded`);

// ---- learn ----
const learn = [
  ["basics", "IPO me apply kaise karein — step by step", "ipo-me-apply-kaise-karein-step-by-step",
    "IPO me apply karna simple hai agar steps sahi order me kiye jayein.\n\n**Step 1 — Demat account:** IPO shares demat account me aate hain, isliye active demat account zaroori hai.\n\n**Step 2 — Application:** Apne broker ke app ya bank ke ASBA portal se IPO chunein. Price band ke andar bid amount daalein. Retail investors ke liye cut-off price best option hai.\n\n**Step 3 — UPI Mandate:** UPI se apply karne par mandate approval aayega — use approve karna zaroori hai.\n\n**Step 4 — Allotment:** Basis of allotment ke baad status check karein. Allotment milne par shares demat me aate hain, nahi milne par paisa unblock ho jaata hai.\n\n**Step 5 — Listing:** Listing day par shares exchange par trade hote hain."],
  ["basics", "Mainboard vs SME IPO — kya farak hai?", "mainboard-vs-sme-ipo-kya-farak-hai",
    "Mainboard aur SME IPO dono company ke liye paisa uthane ke raste hain, lekin rules alag hain.\n\n**Mainboard IPO:** NSE/BSE ke main segment me list hota hai. Company ka size bada hota hai, reporting zyada strict hoti hai. Retail investors ke liye minimum lot size ₹10,000–₹15,000 ke around hota hai.\n\n**SME IPO:** Chhoti companies ke liye alag platform hai. Minimum investment zyada hota hai (₹1 lakh+). Liquidity kam ho sakti hai aur price swings zyada hote hain — risk bhi zyada hota hai.\n\nPehli baar invest karne walon ke liye mainboard IPO comparatively safer shuruaat hai."],
  ["basics", "Allotment process samjhein — basis se listing tak", "allotment-process-samjhein-basis-se-listing-tak",
    "IPO band hone ke baad allotment ka process shuru hota hai.\n\n**1. Basis of Allotment:** Registrar decide karta hai kis applicant ko kitne shares milenge. Zyada subscription par retail category me lucky draw hota hai.\n\n**2. Refunds / Unblock:** Jinhe allotment nahi mila unka paisa 1-2 din me wapas/unblock ho jaata hai.\n\n**3. Demat Credit:** Allotted shares demat account me credit hote hain — listing se 1 din pehle tak.\n\n**4. Listing:** Shares stock exchange par list hote hain aur trading shuru hoti hai."],
];
order = 0;
for (const [type, title, slug, content] of learn) {
  await conn.query(
    "INSERT INTO learn (type, title, slug, content, sort_order, status) VALUES (?,?,?,?,?,1)",
    [type, title, slug, content, order++]
  );
}
console.log("learn: 3 seeded");

await conn.end();
console.log("\nSeed complete. Admin login: /admin  (superadmin@moneynaama.com / Superadmin@123)");
