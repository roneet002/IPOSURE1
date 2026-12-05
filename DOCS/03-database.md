# 03 — Database (project IPOSURE1, DB `iposure1`, MariaDB port 3307)

Schema file: `db/schema.sql` (utf8mb4 / InnoDB). Apply: `node scripts/setup.mjs`.
Demo data: `node scripts/seed.mjs`.

## Tables

### users
Admin accounts. `role` ENUM(`superadmin`,`admin`,`editor`), `status` 1/0, unique `email`,
`password_hash` bcrypt.

### ipos
Ek hi table me company + issue + lifecycle: `name`, `slug` (unique), `logo_url`,
`category` ENUM(`mainboard`,`sme`), `industry`, `about`, `website`, `registrar`, `tag`,
`price_min`/`price_max` (price band), `lot_size`, `issue_size_cr`, `open_date`, `close_date`,
`allotment_date`, `listing_date`, `status` ENUM(`upcoming`,`open`,`closed`,`listed`),
`drhp_filed`, `watchlist`, `seo_title`, `seo_description`. Indexes: status, open_date, listing_date.

### gmp
One row per IPO: `ipo_id` (unique FK), `gmp`, `est_listing_gain_pct`, `trend` ENUM(up/down/stable).

### subscriptions
`ipo_id` (unique FK), `qib`, `nii`, `rii`, `total` (times).

### performances
Listed snapshot: `ipo_id` (unique FK), `issue_price`, `listing_price`, `listing_gain_pct`,
`current_price`, `gain_from_issue_pct`, `listed_on`.

### news
`category` ENUM(`ipo`,`finance`,`market`), `title`, `slug` (unique), `excerpt`, `content`,
`image_url`, `published_at`, `status`.

### podcasts
`episode_no`, `title`, `description`, `duration_min`, `published_on`, `category`, `host`,
`audio_url`, `spotify_url`, `youtube_url`, `featured`, `status`.

### faqs
`question`, `answer`, `sort_order`, `status`.

### glossary
`term`, `slug` (unique), `definition`, `sort_order`, `status`.

### learn
Articles: `type` ENUM(`basics`,`gmp-guide`), `title`, `slug` (unique), `content` (markdown-ish
text), `sort_order`, `status`. Home section 11 (IPOSURE1) isi se excerpt nikalta hai —
`content` column list query me select hona zaroori hai (2026-12-05 fix).

### events
Calendar: `ipo_id` FK, `event_date`, `event_type` ENUM(`open`,`close`,`allotment`,`listing`),
unique (ipo_id, event_date, event_type).

### timelines
Allotment journey per IPO: `step_no`, `step_name`, `step_desc`,
`step_status` ENUM(`done`,`pending`), `done_date`.

### settings
Key/value (`skey` PK, `sval`). Localized keys suffix ke saath: `hero_title.en`, `hero_title.hi`,
`seo_description.en`, ... Common keys: `site_name`, `tagline`, `announcement_bar`,
`hero_eyebrow.*`, `hero_title.*`, `hero_subtitle.*`, `hero_cta_primary.*`, `hero_cta_secondary.*`,
`newsletter_title.*`, `newsletter_subtitle.*`, `seo_title.*`, `seo_description.*`,
`disclaimer.*`, `footer_about.*`, `gmp_updated_label.*`, `contact_email`, `contact_phone`,
`contact_address`, `socials` (JSON string).

### subscribers
Newsletter: `email` (unique), `status`, `created_at`.

## Notes

- Saare child tables `ipos.id` par `ON DELETE CASCADE` rakhti hain.
- `settings` me naya key add karna ho to seed ya admin Settings page se; code `pickLocale()`
  se `.en`/`.hi` suffix resolve karta hai.
- DB name schema.sql me hardcoded hai (`CREATE DATABASE ... USE iposure1`) — clone banate waqt
  yahi line sabse pehle badalni hoti hai.
