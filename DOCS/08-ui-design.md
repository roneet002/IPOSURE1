# 08 — UI Design System (project IPOSURE1 — Red-Yellow-White)

Yeh project IPOSURE ka functional clone hai (saari functionality same), sirf UI alag hai:
attached mock ke mutabiq **maroon topbar + white header + cream hero + sections (number-free
headings) + tools grid**, aur neeche **AajKaMarket-style dark-blue columned footer** (brand +
join-channels card, 4 link columns, Free Tools strip, legal disclaimer blocks, copyright).

## Design tokens (`src/app/globals.css` `@theme`)

| Token | Value | Use |
| --- | --- | --- |
| `deep` | #7a1010 | maroon TopBar background |
| `cream` | #fff9e8 | hero band + table head + calendar cells |
| `cline` | #f3e2b8 | yellow borders (cards, table lines) |
| `thead` | #fff6dd | table header row |
| `goldink` | #8a6d3b | muted gold text (table heads, sub-lines) |
| `brand` / `brand-dark` | #d32f2f / #b71c1c | red headings, buttons, scroll-top button |
| `cta` | #ffc107 | yellow buttons (Notify Me, Listing Performance) |

## Utilities (`globals.css`)

- `.btn-red`, `.btn-yellow`, `.btn-white` — rounded-full pill buttons
- `.card-y` — white card + yellow border (har section isi me hota hai)
- `.pill-open` / `.pill-upcoming` / `.pill-listed` — status pills
- `.chip-yellow` / `.chip-green` — allotment timeline chips
- `.tbl-y` — yellow table: thead th cream/10px uppercase, tbody td border-top cline
- `.bar-track` / `.bar-fill` — progress bars (**`block` zaroori** — inline span se blob banta hai)

## Page structure (home, `/[locale]/page.tsx`)

1. `TopBar` (maroon): LIVE line + IST date + updated • right: 4 language buttons
   (English/हिंदી/ગુજરાતી/Hinglish) + Allotment•Performance•Calendar
2. `Header` (white sticky): "MoneyNaama." wordmark + tagline, 8 nav items (incl. **Tools**), red "Live IPO →"
3. `HomeClient` (client): cream hero — red badge, 3-line H1 (red spans), subtitle, 4 stat
   cards; right search card (yellow border) jo sections 1–3 filter karta hai; trending chips;
   highlight box; phir sections **1, 2, 3** (Mainboard list / Open / Upcoming tables)
4. Section **4** `SubscriptionSection` — QIB/NII/RII bars + "Abhi Khula Nahi" card
5. Section **5** `AllotmentChecker` — select + PAN + timeline chips
6. Section **6** `IpoCalendar` — legend dots + month grid + note line
7. Section **7** `PerformanceSection` — listed performance table
8. Section **8** `NewsCards` — category chips + 3 cards
9. `PodcastSection` — YouTube / Instagram tabs. Home par **3 videos + centered "View All"**
   (`/[locale]/podcast` par le jata hai); podcast page par sab episodes + click → **modal popup**
10. `ToolsSection` — free-tools grid: category-wise headings + rounded-2xl tool cards
    (icon + name + short + description), "All calculators →" CTA. **Ab Basics+FAQ ke UPAR**
    (brief ke mutabiq). `/tools` page isi ka full version hai.
11. `BasicsFaq` — IPO Basics + FAQ do cards (heading number-free)
12. `Footer` (dark-blue `#1a3a5c`, AajKaMarket-style): brand column + join-channels card
    (Telegram/WhatsApp — sirf tab dikhta hai jab Admin→Settings→socials me URLs hon), 4 link
    columns (Market Data / Brokers & Accounts / Company / Guides & Policies), Free Tools strip,
    `FooterDisclaimer` (statutory disclaimer + data sources + market risk), copyright line
13. `ScrollTopButton` — fixed bottom-right red circle (scroll > 400 → show, click → top)

## Section heading pattern

`SectionHeading { title, subtitle, right }` — red 3px left bar + Title (17px extrabold) +
gray subtitle; right side red link ("View All IPO →" etc.). **Heading numbers hata diye gaye**
(pehle "N. Title" tha — ab sirf "Title"); `content-manifest.ts` + `messages/*.json` eyebrows
dono se numbers strip.

## Data rules jo mock se aayi hain

- Home sections me **sirf Mainboard IPO** (`category='mainboard'` filter) — "No SME"
- Hero copy DB `settings` se: `hero_title.*` = "Har Mainboard IPO.", subtitle = positioning line
- Podcast rows DB me `youtube_url` / `instagram_url` rakhti hain — section inhe embed tabs me dikhata hai
- Basics excerpts `learn.content` se (markdown markers hata ke ~110 chars)

## IPOSURE se farak (sirf UI)

| Cheez | IPOSURE | IPOSURE1 |
| --- | --- | --- |
| Canvas | gray + white cards | cream/yellow cards |
| Top bar | nahi | maroon TopBar |
| Sections | blocks bina number | number-free headings + tools grid (Tools, Basics+FAQ ke upar) |
| Language switch | header pills | TopBar 4 buttons (en/hi/gu/hinglish) |
| Footer | dark columns | dark-blue AajKaMarket-style columns + legal blocks |

Functionality (APIs, admin, i18n, SEO, DB schema) bilkul same — sirf DB name/port alag.
