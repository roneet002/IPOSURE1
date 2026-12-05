# 08 — UI Design System (project IPOSURE1 — Red-Yellow-White)

Yeh project IPOSURE ka functional clone hai (saari functionality same), sirf UI alag hai:
attached mock ke mutabiq **maroon topbar + white header + cream hero + numbered sections
1–11 + black centered footer**.

## Design tokens (`src/app/globals.css` `@theme`)

| Token | Value | Use |
| --- | --- | --- |
| `deep` | #7a1010 | maroon TopBar background |
| `cream` | #fff9e8 | hero band + table head + calendar cells |
| `cline` | #f3e2b8 | yellow borders (cards, table lines) |
| `thead` | #fff6dd | table header row |
| `goldink` | #8a6d3b | muted gold text (table heads, sub-lines) |
| `brand` / `brand-dark` | #d32f2f / #b71c1c | red headings, buttons, scroll-top button |
| `cta` | #ffc107 | yellow buttons (Notify Me, GMP Today) |

## Utilities (`globals.css`)

- `.btn-red`, `.btn-yellow`, `.btn-white` — rounded-full pill buttons
- `.card-y` — white card + yellow border (har section isi me hota hai)
- `.pill-open` / `.pill-upcoming` / `.pill-listed` — status pills
- `.chip-yellow` / `.chip-green` — allotment timeline chips
- `.tbl-y` — yellow table: thead th cream/10px uppercase, tbody td border-top cline
- `.bar-track` / `.bar-fill` — progress bars (**`block` zaroori** — inline span se blob banta hai)

## Page structure (home, `/[locale]/page.tsx`)

1. `TopBar` (maroon): LIVE line + date + updated • right: English/हिंदी + Allotment•GMP•Calendar
2. `Header` (white sticky): "IPO SURE." wordmark + tagline, 7 nav items, red "Live IPO →"
3. `HomeClient` (client): cream hero — red badge, 3-line H1 (red spans), subtitle, 4 stat
   cards; right search card (yellow border) jo sections 1–3 filter karta hai; trending chips;
   highlight box; phir sections **1, 2, 3** (Mainboard list / Open / Upcoming tables)
4. Section **4** `GmpTable` — GMP table + TOP GMP/GMP cards + explainer box
5. Section **5** `SubscriptionSection` — QIB/NII/RII bars + "Abhi Khula Nahi" card
6. Section **6** `AllotmentChecker` — select + PAN + timeline chips
7. Section **7** `IpoCalendar` — legend dots + month grid + note line
8. Section **8** `PerformanceSection` — listed performance table
9. Section **9** `NewsCards` — category chips + 3 cards
10. Section **10** `PodcastSection` — featured player row + 3 episode cards
11. Section **11** `BasicsFaq` — IPO Basics + FAQ do cards
12. `Footer` (black, centered): yellow wordmark, links row, disclaimer
13. `ScrollTopButton` — fixed bottom-right red circle (scroll > 400 → show, click → top)

## Section heading pattern

`SectionHeading { num, title, subtitle, right }` — red 3px left bar + "N. Title" (17px
extrabold) + gray subtitle; right side red link ("View All IPO →" etc.).

## Data rules jo mock se aayi hain

- Home sections me **sirf Mainboard IPO** (`category='mainboard'` filter) — "No SME"
- Hero copy DB `settings` se: `hero_title.*` = "Har Mainboard IPO.", subtitle = positioning line
- Podcast titles DB me "IPO SURE Ep 12 - ..." hain → UI me `lbl()` se "Ep 12 — ..." normalize
- Basics excerpts `learn.content` se (markdown markers hata ke ~110 chars)

## IPOSURE se farak (sirf UI)

| Cheez | IPOSURE | IPOSURE1 |
| --- | --- | --- |
| Canvas | gray + white cards | cream/yellow cards |
| Top bar | nahi | maroon TopBar |
| Sections | blocks bina number | numbered 1–11 |
| Language switch | header pills | TopBar buttons |
| Footer | dark columns | black centered |

Functionality (APIs, admin, i18n, SEO, DB schema) bilkul same — sirf DB name/port alag.
