-- ============================================================
-- MoneyNaama — MariaDB schema (v1)
-- Charset: utf8mb4. Engine: InnoDB.
-- Run:  mariadb -u root -p < db/schema.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS iposure1
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE iposure1;

-- ------------------------------------------------------------
-- Users (superadmin / admin / editor)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name          VARCHAR(100)  NOT NULL,
  email         VARCHAR(190)  NOT NULL,
  password_hash VARCHAR(255)  NOT NULL,
  role          ENUM('superadmin','admin','editor') NOT NULL DEFAULT 'editor',
  status        TINYINT(1)    NOT NULL DEFAULT 1,   -- 1 active, 0 disabled
  created_at    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- IPOs (single table: company + issue + lifecycle)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS ipos (
  id              INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name            VARCHAR(200) NOT NULL,             -- company name
  slug            VARCHAR(220) NOT NULL,             -- SEO url
  logo_url        VARCHAR(500) NULL,                 -- square logo
  category        ENUM('mainboard','sme') NOT NULL DEFAULT 'mainboard',
  industry        VARCHAR(120) NULL,                 -- e.g. Solar, FMCG
  about           TEXT NULL,                         -- short description
  website         VARCHAR(255) NULL,
  registrar       VARCHAR(150) NULL,
  registrar_url   VARCHAR(500) NULL,                   -- "Check on Registrar" redirect (spec 6)
  tag             VARCHAR(20) NULL,                  -- hot / new / trending / value / tech
  price_min       DECIMAL(10,2) NULL,                -- price band
  price_max       DECIMAL(10,2) NULL,
  lot_size        INT NULL,
  issue_size_cr   DECIMAL(12,2) NULL,                -- issue size in Cr
  promoter_pre    DECIMAL(5,2)  NULL,                -- deep-dive: promoter holding pre-IPO (%)
  promoter_post   DECIMAL(5,2)  NULL,                -- deep-dive: promoter holding post-IPO (%)
  fresh_issue_cr  DECIMAL(12,2) NULL,                -- deep-dive: fresh issue (Rs Cr)
  ofs_cr          DECIMAL(12,2) NULL,                -- deep-dive: offer-for-sale (Rs Cr)
  revenue_cr      DECIMAL(12,2) NULL,                -- deep-dive: latest FY revenue (Rs Cr)
  profit_cr       DECIMAL(12,2) NULL,                -- deep-dive: latest FY net profit (Rs Cr)
  pe_ratio        DECIMAL(8,2)  NULL,                -- deep-dive: P/E at upper price band
  rating          DECIMAL(3,1)  NULL,                -- deep-dive: MoneyNaama score /5
  strengths       TEXT          NULL,                -- deep-dive: newline-separated strengths
  risks           TEXT          NULL,                -- deep-dive: newline-separated risks
  detail_json     LONGTEXT      NULL,                -- detail-page blocks (JSON: subscription, keyValues, lots, documents, reservation, statusDays, applications, valuations, financials, promoters, objectives, peers, contacts, faqs)
  open_date       DATE NULL,
  close_date      DATE NULL,
  allotment_date  DATE NULL,
  listing_date    DATE NULL,
  status          ENUM('upcoming','open','closed','listed') NOT NULL DEFAULT 'upcoming',
  drhp_filed      TINYINT(1) NOT NULL DEFAULT 0,     -- upcoming badge: DRHP Filed
  watchlist       TINYINT(1) NOT NULL DEFAULT 0,     -- upcoming badge: Watchlist
  seo_title       VARCHAR(300) NULL,
  seo_description VARCHAR(500) NULL,
  created_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_ipos_slug (slug),
  KEY idx_ipos_status (status),
  KEY idx_ipos_open_date (open_date),
  KEY idx_ipos_listing_date (listing_date)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Subscription figures
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS subscriptions (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  ipo_id     INT UNSIGNED NOT NULL,
  qib        DECIMAL(8,2) NULL,
  nii        DECIMAL(8,2) NULL,
  rii        DECIMAL(8,2) NULL,
  total      DECIMAL(8,2) NULL,   -- overall times
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_sub_ipo (ipo_id),
  CONSTRAINT fk_sub_ipo FOREIGN KEY (ipo_id) REFERENCES ipos(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Listed performance snapshot
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS performances (
  id                   INT UNSIGNED NOT NULL AUTO_INCREMENT,
  ipo_id               INT UNSIGNED NOT NULL,
  issue_price          DECIMAL(10,2) NOT NULL,
  listing_price        DECIMAL(10,2) NOT NULL,
  listing_gain_pct     DECIMAL(6,2)  NOT NULL DEFAULT 0,
  current_price        DECIMAL(10,2) NULL,
  gain_from_issue_pct  DECIMAL(6,2)  NULL,
  listed_on            DATE NULL,
  updated_at           TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_perf_ipo (ipo_id),
  CONSTRAINT fk_perf_ipo FOREIGN KEY (ipo_id) REFERENCES ipos(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- News / stories
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS news (
  id           INT UNSIGNED NOT NULL AUTO_INCREMENT,
  category     ENUM('ipo','finance','market') NOT NULL DEFAULT 'ipo',
  title        VARCHAR(300) NOT NULL,
  slug         VARCHAR(320) NOT NULL,
  excerpt      VARCHAR(600) NULL,
  content      MEDIUMTEXT NULL,
  image_url    VARCHAR(500) NULL,
  published_at DATETIME NOT NULL,
  status       TINYINT(1) NOT NULL DEFAULT 1,  -- 1 published, 0 draft
  created_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_news_slug (slug),
  KEY idx_news_published (status, published_at)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Podcasts
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS podcasts (
  id           INT UNSIGNED NOT NULL AUTO_INCREMENT,
  episode_no   INT NOT NULL,
  title        VARCHAR(300) NOT NULL,
  description  TEXT NULL,
  duration_min INT NOT NULL DEFAULT 0,
  published_on DATE NOT NULL,
  category     VARCHAR(50) NULL,
  host         VARCHAR(100) NULL,
  audio_url    VARCHAR(500) NULL,
  instagram_url VARCHAR(500) NULL,
  youtube_url  VARCHAR(500) NULL,
  featured     TINYINT(1) NOT NULL DEFAULT 0,
  status       TINYINT(1) NOT NULL DEFAULT 1,
  created_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- FAQs
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS faqs (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  question   VARCHAR(500) NOT NULL,
  answer     TEXT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  status     TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_faqs_sort (sort_order)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Glossary terms
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS glossary (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  term       VARCHAR(200) NOT NULL,
  slug       VARCHAR(220) NOT NULL,
  definition TEXT NOT NULL,
  grp        VARCHAR(100) NULL DEFAULT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  status     TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_glossary_slug (slug)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Learn articles (IPO Basics)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS learn (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  type       ENUM('basics') NOT NULL DEFAULT 'basics',
  title      VARCHAR(300) NOT NULL,
  slug       VARCHAR(320) NOT NULL,
  content    MEDIUMTEXT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  status     TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_learn_slug (slug)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Calendar events (open / close / allotment / listing)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS events (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  ipo_id     INT UNSIGNED NOT NULL,
  event_date DATE NOT NULL,
  event_type ENUM('open','close','allotment','listing') NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_event (ipo_id, event_date, event_type),
  KEY idx_events_date (event_date),
  CONSTRAINT fk_event_ipo FOREIGN KEY (ipo_id) REFERENCES ipos(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Allotment journey steps (per IPO)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS timelines (
  id        INT UNSIGNED NOT NULL AUTO_INCREMENT,
  ipo_id    INT UNSIGNED NOT NULL,
  step_no   TINYINT NOT NULL,
  step_name VARCHAR(100) NOT NULL,
  step_desc VARCHAR(300) NULL,
  step_status ENUM('done','pending') NOT NULL DEFAULT 'pending',
  done_date DATE NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_timeline (ipo_id, step_no),
  CONSTRAINT fk_timeline_ipo FOREIGN KEY (ipo_id) REFERENCES ipos(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Site settings (key/value; localized keys use suffix .en / .hi)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS settings (
  skey VARCHAR(100) NOT NULL,
  sval TEXT NULL,
  PRIMARY KEY (skey)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Newsletter subscribers
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS subscribers (
  id         INT UNSIGNED NOT NULL AUTO_INCREMENT,
  email      VARCHAR(190) NOT NULL,
  status     TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_subscribers_email (email)
) ENGINE=InnoDB;
