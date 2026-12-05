# 05 — Admin Panel & Roles (project IPOSURE1)

- Panel URL: `http://localhost:3001/admin` (login: `http://localhost:3001/admin/login`)
- Auth: bcrypt hash + `jose` JWT, httpOnly cookie; `/api/auth/me` se current user
- Admin pages locale ke bahar hain (`src/app/admin/...`), isliye `/en/admin` 404 hai — yeh
  expected behaviour hai, bug nahi.

## Demo logins (seed se aaye hain — local dev ke liye)

| Role | Email | Password |
| --- | --- | --- |
| superadmin | superadmin@iposure.com | Superadmin@123 |
| admin | admin@iposure.com | Admin@123 |
| editor | editor@iposure.com | Editor@123 |

Production me ye accounts delete/disable kar dena (Users page se, superadmin se).

## Role matrix

| Area | editor | admin | superadmin |
| --- | --- | --- | --- |
| Dashboard (`/admin`) | ✔ | ✔ | ✔ |
| IPOs CRUD | ✔ | ✔ | ✔ |
| GMP / Subscription / Performance / Timeline | ✔ | ✔ | ✔ |
| News / Podcasts / FAQs / Glossary / Learn | ✔ | ✔ | ✔ |
| Settings (site copy, hero, SEO, disclaimer) | ✖ | ✔ | ✔ |
| Stats + Subscribers | ✖ | ✔ | ✔ |
| Users (create/update/delete, role change) | ✖ | ✖ | ✔ |

## Admin pages (page-wise panel)

`/admin` dashboard • `/admin/ipos` (+ `/admin/ipos/[id]` edit) • `/admin/gmp` •
`/admin/performance` • `/admin/subscriptions` nahi alag page — GMP/Performance pages ke andar
IPO-wise form • `/admin/timeline` • `/admin/news` • `/admin/podcasts` • `/admin/faqs` •
`/admin/glossary` • `/admin/learn` • `/admin/settings` • `/admin/subscribers` • `/admin/users`

## Notes

- Editor ko Settings/Users pages par access nahi — route guard 403 deta hai.
- Password change sirf superadmin Users page se (khud ka password login ke baad `/admin/users`
  me apni row edit karke).
- Cookie localhost par dono projects share ho sakti hai kyunki dev me `JWT_SECRET` same hai;
  alag secret rakhein to sessions alag ho jayenge.
