#!/usr/bin/env node
/**
 * Automated database backup (free: uses the bundled mysqldump binary).
 *
 *   npm run backup
 *
 * Writes backups/<db>-<timestamp>.sql via mysqldump --single-transaction and
 * keeps only the last BACKUP_KEEP (default 7) dumps. Schedule it with Windows
 * Task Scheduler (daily) — see DOCS/PRODUCTION-READY.md for the exact steps.
 * Credentials come from the same env vars as the app (.env); the password is
 * passed via MYSQL_PWD so it never appears in the process argument list.
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const host = process.env.DB_HOST || "127.0.0.1";
const port = process.env.DB_PORT || "3307";
const user = process.env.DB_USER || "root";
const password = process.env.DB_PASSWORD || "";
const db = process.env.DB_NAME || "iposure1";
const bin = process.env.MYSQLDUMP_BIN || "C:/mariadb/mariadb-11.4.7-winx64/bin/mysqldump.exe";
const keep = Number(process.env.BACKUP_KEEP || 7);

const outDir = path.join(root, "backups");
fs.mkdirSync(outDir, { recursive: true });

const stamp = new Date().toISOString().replace(/[:T]/g, "-").slice(0, 19);
const file = path.join(outDir, `${db}-${stamp}.sql`);

const res = spawnSync(
  bin,
  [
    `--host=${host}`,
    `--port=${port}`,
    `--user=${user}`,
    "--single-transaction",
    "--routines",
    "--triggers",
    `--result-file=${file}`,
    db,
  ],
  { env: { ...process.env, MYSQL_PWD: password }, stdio: "inherit" }
);

if (res.status !== 0 || !fs.existsSync(file)) {
  console.error(`[backup] FAILED for ${db} (exit ${res.status})`);
  process.exit(1);
}

// retention: keep only the newest `keep` dumps
const dumps = fs
  .readdirSync(outDir)
  .filter((f) => f.endsWith(".sql"))
  .map((f) => ({ f, t: fs.statSync(path.join(outDir, f)).mtimeMs }))
  .sort((a, b) => b.t - a.t);
for (const old of dumps.slice(keep)) {
  fs.unlinkSync(path.join(outDir, old.f));
  console.log(`[backup] pruned old dump ${old.f}`);
}

const kb = Math.round(fs.statSync(file).size / 1024);
console.log(`[backup] OK ${path.relative(root, file)} (${kb} KB, keeping ${Math.min(dumps.length, keep)})`);
