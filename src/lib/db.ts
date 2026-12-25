import mysql from "mysql2/promise";
import type { ResultSetHeader } from "mysql2";

// MariaDB connection (mysql2 is fully compatible with MariaDB)
const pool = mysql.createPool({
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT || 3307),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "iposure1",
  waitForConnections: true,
  connectionLimit: 10,
  namedPlaceholders: true,
  charset: "utf8mb4",
  timezone: "local",
  // dates as "YYYY-MM-DD HH:MM:SS" strings — app code treats dates as strings everywhere
  dateStrings: true,
});

export type Row = Record<string, unknown>;

export async function query<T = Row>(
  sql: string,
  params?: Record<string, unknown> | unknown[]
): Promise<T[]> {
  const [rows] = await pool.query(sql, params as never);
  return rows as T[];
}

export async function queryOne<T = Row>(
  sql: string,
  params?: Record<string, unknown> | unknown[]
): Promise<T | null> {
  const rows = await query<T>(sql, params);
  return rows[0] ?? null;
}

/** For INSERT/UPDATE/DELETE — returns ResultSetHeader (insertId, affectedRows) */
export async function execute(
  sql: string,
  params?: Record<string, unknown> | unknown[]
): Promise<ResultSetHeader> {
  const [result] = await pool.query(sql, params as never);
  return result as ResultSetHeader;
}

export function toNum(v: unknown): number | null {
  if (v === null || v === undefined) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

export default pool;
