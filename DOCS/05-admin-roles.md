# 05 — Admin Panel & Roles (project IPOSURE1)

- Panel URL: `http://localhost:3001/admin` (login: `http://localhost:3001/admin/login`)
- Auth: bcrypt hash + `jose` JWT, httpOnly cookie; `/api/auth/me` se current user
- Admin pages locale ke bahar hain (`src/app/admin/...`), isliye `/en/admin` 404 hai — yeh
  expected behaviour hai, bug nahi.

## Demo logins (seed se aaye hain — local dev ke liye)

| Role | Email | Password |
| --- | --- | --- |
| superadmin | superadmin@moneynaama.com | Superadmin@123 |
| admin | admin@moneynaama.com | Admin@123 |
| editor | editor@moneynaama.com | Editor@123 |

Production me ye accounts delete/disable kar dena (Users page se, superadmin se).

## Role matrix

| Area | editor | admin | superadmin |
| --- | --- | --- | --- |
| Dashboard (`/admin`) | ✔ | ✔ | ✔ |
| IPOs CRUD | ✔ | ✔ | ✔ |
| Subscription / Performance / Timeline | ✔ | ✔ | ✔ |
| News / Podcasts / FAQs / Glossary / Learn | ✔ | ✔ | ✔ |
| Excel bulk import (download/preview/apply) | ✔ | ✔ | ✔ |
| Rich-text editor + image upload | ✔ | ✔ | ✔ |
| Settings (4-language site copy, hero, SEO, footer, banner, sections) | ✖ | ✔ | ✔ |
| Stats + Subscribers (delete admin+) | ✖ | ✔ | ✔ |
| Users (create/update/delete, role change) | ✖ | ✖ | ✔ |

## Admin pages (page-wise panel)

`/admin` dashboard • `/admin/ipos` (+ `/admin/ipos/[id]` edit) •
`/admin/performance` • `/admin/subscriptions` • `/admin/timeline` • `/admin/news` •
`/admin/podcasts` • `/admin/faqs` •
`/admin/glossary` • `/admin/learn` • `/admin/settings` • `/admin/subscribers` • `/admin/users`

## Notes

- **Excel bulk import**: 6 sections (IPOs/News/Podcasts/FAQs/Glossary/Learn) ke admin page par
  `SheetImport` card — "Download Excel" se live rows ka .xlsx milta hai, bharo, "Preview" (kuch
  save nahi) fir "Import karo". Khali cell = us column ko skip (purani value barqarar); nayi row
  ke liye identity/title + required fields zaroori. Report created/updated/unchanged/failed dikhata hai.
- **Settings** me 4 language tabs (English/हिंदी/ગુજરાતી/Hinglish) — har tab par us locale ka site
  copy, hero, footer, legal, page-top announcement banner, aur home sections editable.
- Editor ko Settings/Users pages par access nahi — route guard 403 deta hai.
- Password change sirf superadmin Users page se (khud ka password login ke baad `/admin/users`
  me apni row edit karke).
- Cookie localhost par dono projects share ho sakti hai kyunki dev me `JWT_SECRET` same hai;
  alag secret rakhein to sessions alag ho jayenge.
