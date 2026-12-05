// One-time setup helper: creates the database and runs the seed.
// Run: node scripts/setup.mjs
import mysql from "mysql2/promise";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execSync } from "node:child_process";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");

const envPath = path.join(root, ".env");
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

const host = process.env.DB_HOST || "127.0.0.1";
const port = Number(process.env.DB_PORT || 3306);
const user = process.env.DB_USER || "root";
const pass = process.env.DB_PASSWORD || "";
const dbName = process.env.DB_NAME || "iposure";

console.log(`Connecting to MariaDB at ${host}:${port} as "${user}"...`);
const conn = await mysql.createConnection({ host, port, user, password: pass, charset: "utf8mb4" });

console.log(`Creating database "${dbName}" (if missing)...`);
await conn.query(
  `CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
);

console.log("Applying schema (db/schema.sql)...");
const schema = fs.readFileSync(path.join(root, "db", "schema.sql"), "utf8");
const statements = schema
  .replace(/--.*$/gm, "")
  .split(";")
  .map((s) => s.trim())
  .filter(Boolean);
for (const stmt of statements) {
  try {
    await conn.query(stmt);
  } catch (e) {
    // "database exists" etc. — skip harmless duplicates
    if (!/already exists|Duplicate/i.test(String(e.message))) throw e;
  }
}
await conn.end();
console.log("Schema applied.");

console.log("Running seed...");
execSync("node scripts/seed.mjs", { cwd: root, stdio: "inherit" });
console.log("Setup complete. Start the app with: npm run dev");
