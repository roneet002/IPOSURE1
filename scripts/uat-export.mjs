#!/usr/bin/env node
/**
 * Builds the one SQL file to import on Hostinger/UAT (phpMyAdmin → Import).
 *
 *   npm run uat:sql
 *
 * Writes backups/uat-import-latest.sql (stable name, always overwritten) from the
 * local DB named in .env (DB_NAME, default iposure1). The local DB is the source of
 * truth for content, so this file carries BOTH the table structure (new columns like
 * ipos.detail_json / glossary.grp) AND the rows — one import brings UAT to parity.
 *
 * Deliberately excluded (never touched on UAT):
 *   users        — admin logins/passwords on UAT stay exactly as they are
 *   subscribers  — real newsletter signups collected on UAT are not overwritten
 *   subscriptions— real application/submission rows on UAT are not overwritten
 * Those three tables already exist on UAT with the same structure, so nothing there
 * needs a schema change; only the content tables are re-created.
 *
 * No CREATE DATABASE / USE statements are emitted, so the file imports straight into
 * whichever database is selected in phpMyAdmin (u638110600_moneynaama on Hostinger).
 * Password goes through MYSQL_PWD so it never appears in the process argument list.
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// .env is read here (plain terminal run, no dotenv dependency): real env vars win.
const envFile = path.join(root, ".env");
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)$/);
    if (!m) continue;
    const key = m[1];
    if (process.env[key] !== undefined) continue;
    process.env[key] = m[2].trim().replace(/^["']|["']$/g, "");
  }
}

const host = process.env.DB_HOST || "127.0.0.1";
const port = process.env.DB_PORT || "3307";
const user = process.env.DB_USER || "root";
const password = process.env.DB_PASSWORD || "";
const db = process.env.DB_NAME || "iposure1";
const bin = process.env.MYSQLDUMP_BIN || "C:/mariadb/mariadb-11.4.7-winx64/bin/mysqldump.exe";

const outDir = path.join(root, "backups");
fs.mkdirSync(outDir, { recursive: true });
const file = path.join(outDir, "uat-import-latest.sql");

const skip = ["users", "subscribers", "subscriptions"].map((t) => `--ignore-table=${db}.${t}`);

const res = spawnSync(
  bin,
  [
    `--host=${host}`,
    `--port=${port}`,
    `--user=${user}`,
    "--single-transaction",
    "--quick",
    "--no-tablespaces",
    "--add-drop-table",
    "--skip-dump-date",
    "--default-character-set=utf8mb4",
    ...skip,
    `--result-file=${file}`,
    db,
  ],
  { env: { ...process.env, MYSQL_PWD: password }, stdio: "inherit" }
);

if (res.status !== 0 || !fs.existsSync(file)) {
  console.error(`[uat:sql] FAILED for ${db} (exit ${res.status})`);
  process.exit(1);
}

// Guard rails: the file must be portable (no db-name lock-in) and must carry the content tables.
const sql = fs.readFileSync(file, "utf8");
const bad = ["CREATE DATABASE", "USE `"].filter((needle) => sql.includes(needle));
if (bad.length) {
  console.error(`[uat:sql] FAILED — file contains ${bad.join(" / ")}; phpMyAdmin import would fail`);
  process.exit(1);
}
const tables = [...sql.matchAll(/DROP TABLE IF EXISTS `([a-z_]+)`/g)].map((m) => m[1]).sort();
const missing = ["ipos", "glossary", "faqs", "settings", "performances"].filter((t) => !tables.includes(t));
if (missing.length) {
  console.error(`[uat:sql] FAILED — content table(s) missing from dump: ${missing.join(", ")}`);
  process.exit(1);
}
for (const t of ["users", "subscribers", "subscriptions"]) {
  if (tables.includes(t)) {
    console.error(`[uat:sql] FAILED — ${t} must never be in this file`);
    process.exit(1);
  }
}

const kb = Math.round(fs.statSync(file).size / 1024);
console.log(`[uat:sql] OK  ${path.relative(root, file).replace(/\\/g, "/")}  (${kb} KB)`);
console.log(`[uat:sql] tables re-created on import: ${tables.join(", ")}`);
console.log("[uat:sql] untouched on UAT: users, subscribers, subscriptions");
console.log("[uat:sql] import: Hostinger panel → phpMyAdmin → select DB → Import → this file → Go");
