# 02 — Setup & Run (project IPOSURE1)

## Prerequisites

- Node.js 20+ (Next.js 16 ke liye)
- Portable MariaDB instance jo **port 3307** par chal rahi ho (yahi hum use karte hain)
- Chrome/Edge (screenshot verification ke liye, optional)

## Pehle warnings

- Port **3306** wali MariaDB Windows service ko start/stop/config **mat** karna — unknown password,
  aur yeh project us par depend nahi karta.
- MongoDB Windows service ko bilkul mat chhedna.
- `.env` me secrets hain — values kabhi copy-paste/print mat karo.

## Env keys (sirf naam — values khud `.env` me hain)

| Key | Meaning |
| --- | --- |
| `DB_HOST` | DB host (127.0.0.1) |
| `DB_PORT` | 3307 (portable MariaDB) |
| `DB_USER` | DB user |
| `DB_PASSWORD` | DB password (print mat karo) |
| `DB_NAME` | `iposure1` |
| `JWT_SECRET` | admin JWT signing secret (print mat karo) |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3001` |

Naya clone banayein to `.env` ko isi project ke `.env` se copy karke sirf `DB_NAME` aur
`NEXT_PUBLIC_SITE_URL` (aur zaroorat ho to `JWT_SECRET`) badlein.

## Install + DB setup

```bash
cd D:\WORK\IPOSURE1
npm install

# schema apply + default users (portable MariaDB 3307 chalni chahiye)
node scripts/setup.mjs

# demo content (ipos, gmp, subscriptions, performances, news, podcasts, faqs, learn, events, timelines, settings)
node scripts/seed.mjs
```

`scripts/setup.mjs` `db/schema.sql` chalata hai jo `CREATE DATABASE IF NOT EXISTS iposure1` +
`USE iposure1` ke saath saari tables banata hai. Agar seed me "Table 'iposure1'.xxx doesn't exist"
aaye to schema.sql me `USE` line isi project ke DB name se match karo.

## Run

```bash
npm run dev      # http://localhost:3001 (Turbopack dev server)
npm run build    # production build
npm run start    # production server (build ke baad)
npm run lint     # eslint
```

Pehli baar dev server slow hota hai (compile); screenshot lene se pehle ek baar
`curl http://localhost:3001/en` se warm karo.

**Zaroori:** running `npm run dev` ke dauran usi folder me `npm run build` mat chalao —
dono `.next` share karte hain aur dev server 500 dene lagta hai. Pehle dev band karo, build
karo, phir dev dobara start karo.

## Admin panel

- URL: `http://localhost:3001/admin` (login page `/admin/login`)
- Demo logins [05-admin-roles.md](./05-admin-roles.md) me hain

## Common issues

| Symptom | Fix |
| --- | --- |
| "Database connect nahi hua" banner | portable MariaDB 3307 start karo, phir `node scripts/setup.mjs` |
| Seed error "Table ... doesn't exist" | `db/schema.sql` me `USE iposure1;` line check karo |
| Port already in use | `3001` par koi aur process hai — band karo ya `next dev -p <port>` badlo |
| Hindi page 404 | URL me `/hi` prefix zaroori hai (locales: `/en`, `/hi`) |
