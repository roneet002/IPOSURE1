# MoneyNaama — Documentation (project IPOSURE1)

Yeh folder is project ke saare kaam ka proper record hai: kya banaya, kaise chalayein,
database me kya hai, kaunse APIs hain, admin roles kya karte hain, aur ab tak kya-kya
change hua (changelog).

## Index

| File | Kya milega |
| --- | --- |
| [01-overview.md](./01-overview.md) | Project kya hai, stack, features, ports/DB |
| [02-setup.md](./02-setup.md) | Install + run + build steps, env keys, DB warnings |
| [03-database.md](./03-database.md) | Saari tables, important columns, settings keys |
| [04-api.md](./04-api.md) | Public + admin + auth REST endpoints (JSON) |
| [05-admin-roles.md](./05-admin-roles.md) | superadmin / admin / editor permissions + demo logins |
| [06-i18n-seo.md](./06-i18n-seo.md) | 4-language (en/hi/gu/hinglish) system, metadata, sitemap, JSON-LD |
| [07-changelog.md](./07-changelog.md) | Date-wise kaam ka record (is session samet) |
| [08-ui-design.md](./08-ui-design.md) | Is project ka UI design system + section map |
| [09-production-ready.md](./09-production-ready.md) | Production hardening + poora webapp master doc |
| [10-local-run.md](./10-local-run.md) | **Local chalane ki saari commands** (DB + app + verify + tests + push) |
| [11-uat-data-sync.md](./11-uat-data-sync.md) | **UAT par data nahi aa raha?** → `npm run uat:sql` + phpMyAdmin import (click path + verify) |

## Roz ka start (2 command — detail [10-local-run.md](./10-local-run.md) me)

```bash
# 1) DB (alag terminal me; 3307 = portable MariaDB)
"C:/mariadb/mariadb-11.4.7-winx64/bin/mysqld.exe" --defaults-file=C:/mariadb/data/my.ini --port=3307 --datadir=C:/mariadb/data --log-error=C:/mariadb/mysqld-3307.log

# 2) app
cd /d/WORK/IPOSURE1 && npm run dev      # http://localhost:3001
```

## Quick facts

- App URL: `http://localhost:3001` (dev), admin panel: `http://localhost:3001/admin`
- Database: MariaDB (portable instance) port **3307**, database name **`iposure1`**
- Public site locales: `/en`, `/hi`, `/gu`, `/hinglish` (charo ke apne `messages/*.json`;
  sirf tools internal labels + na-bhari DB settings `en` par fall back)
- Admin: rich-text editor (Tiptap) + **Excel bulk import** (6 sections) + 4-language Settings
  (site copy, footer, page-top banner, har home section)
- Free Tools: `/tools` (12 calculators) — ported calculator suite,
  data static snapshots (`src/lib/api.ts`) se, admin-editable nahi
- APIs sab JSON return karti hain (`{ ok, data | error }` shape) taaki future mobile app bhi inhi ko use kare

## Zaroori warnings (kabhi mat bhoolna)

1. **Port 3306 wali MariaDB Windows service ko haath mat lagana** — uska password humein
   nahi pata aur woh is project ki nahi hai. Hum sirf portable MariaDB (3307) use karte hain.
2. **MongoDB Windows service ko kuch mat karna** — is project se uska koi lena-dena nahi.
3. `.env` ke values (password/secret) kabhi chat me ya docs me print mat karo; docs me sirf
   key **names** likhe hain.
4. Dono projects (IPOSURE aur IPOSURE1) ek hi machine par alag port + alag database ke saath
   chalte hain; `JWT_SECRET` abhi dono me same hai (localhost dev ke liye theek hai, production
   me alag karna).
