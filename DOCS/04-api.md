# 04 — API Reference (project IPOSURE1, base `http://localhost:3001`)

Sab endpoints JSON return karte hain:

```json
{ "ok": true,  "data": { } }
{ "ok": false, "error": "message" }
```

Future mobile app inhi endpoints ko use karegi — isliye koi bhi page-scrape nahi, sirf REST.

## Public APIs (auth nahi chahiye)

| Method | Path | Query / Body | Kaam |
| --- | --- | --- | --- |
| GET | `/api/public/home` | — | Home page ka bundled payload (settings, open, upcoming, news...) |
| GET | `/api/public/settings` | — | Site settings key/value |
| GET | `/api/public/ipos` | `?status=open\|upcoming\|listed\|closed`, `?q=` | IPO lists |
| GET | `/api/public/ipos/[slug]` | — | Ek IPO ka full detail |
| GET | `/api/public/performance` | — | Listed performance rows |
| GET | `/api/public/calendar` | `?year=2026&month=12` | Month ke events + day map |
| GET | `/api/public/timeline` | `?slug=` | IPO ka allotment timeline steps |
| POST | `/api/public/allotment` | `{ "ipoSlug": "...", "pan": "ABCDE1234F" }` | PAN/application se allotment status (deterministic demo hash) |
| GET | `/api/public/news` | `?category=`, `?q=` | News list |
| GET | `/api/public/news/[slug]` | — | News detail |
| GET | `/api/public/podcasts` | — | YouTube + Instagram episodes |
| GET | `/api/public/faqs` | — | FAQs |
| GET | `/api/public/glossary` | `?q=` | Glossary terms |
| GET | `/api/public/learn` | `?type=basics` | Learn articles |
| GET | `/api/public/learn/[slug]` | — | Article detail (content samet) |
| POST | `/api/public/subscribe` | `{ "email": "a@b.com" }` | Newsletter subscribe |

## Auth APIs

| Method | Path | Body | Kaam |
| --- | --- | --- | --- |
| POST | `/api/auth/login` | `{ email, password }` | httpOnly JWT cookie set karta hai |
| POST | `/api/auth/logout` | — | Cookie clear |
| GET | `/api/auth/me` | — | Current user (401 agar login nahi) |

## Admin APIs (JWT cookie + role check)

| Method | Path | Role | Kaam |
| --- | --- | --- | --- |
| GET/POST | `/api/admin/ipos` | editor+ / admin+ | List / create IPO |
| PUT/DELETE | `/api/admin/ipos/[id]` | editor+ / admin+ | Update / delete IPO |
| PUT | `/api/admin/subscriptions/[ipoId]` | editor+ | Subscription upsert |
| PUT | `/api/admin/performance/[ipoId]` | editor+ | Performance upsert |
| GET/PUT | `/api/admin/timeline/[ipoId]` | editor+ | Timeline steps read / bulk update |
| GET/POST | `/api/admin/news`, `/glossary`, `/faqs`, `/learn`, `/podcasts` | editor+ | List / create |
| PUT/DELETE | `/api/admin/news/[id]` etc. | editor+ / admin+ | Update / delete |
| GET/PUT | `/api/admin/settings` | admin+ | Settings read / bulk save (4-locale localized keys) |
| GET | `/api/admin/stats` | admin+ | Dashboard counts |
| GET | `/api/admin/subscribers` | admin+ | Newsletter subscribers |
| DELETE | `/api/admin/subscribers/[id]` | admin+ | Subscriber delete |
| GET | `/api/admin/sheet?resource=` | editor+ | Section ka live data .xlsx me download |
| POST | `/api/admin/sheet` | editor+ | Excel import (multipart: `resource`, `mode=preview\|apply`, `file`) |
| POST | `/api/upload` | editor+ | Rich-text editor image upload (multipart `file`) |
| GET/POST | `/api/admin/users` | superadmin | Users list / create |
| PUT/DELETE | `/api/admin/users/[id]` | superadmin | User update / delete |

`resource` (Excel) = `ipos` / `news` / `podcasts` / `faqs` / `glossary` / `learn`. Import
preview kuch save nahi karta; `apply` par created/updated/unchanged/failed report milta hai.

Role gate: `editor` = sirf content data-entry (ipos/subs/perf/timeline/news/learn/faqs/
glossary/podcasts); `admin` = editor + settings/stats/subscribers; `superadmin` = admin + users.

## Examples

```bash
curl http://localhost:3001/api/public/ipos?status=open
curl http://localhost:3001/api/public/calendar?year=2026&month=12
curl -X POST http://localhost:3001/api/public/allotment -H 'Content-Type: application/json' \
     -d '{"ipoSlug":"sharma-energy","pan":"ABCDE1234F"}'
curl -X POST http://localhost:3001/api/auth/login -H 'Content-Type: application/json' \
     -d '{"email":"superadmin@moneynaama.com","password":"<demo-password>"}'
```
