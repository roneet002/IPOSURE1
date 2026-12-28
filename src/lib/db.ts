import mysql from "mysql2/promise";
import type { ResultSetHeader } from "mysql2";
import { recordDb, recordCircuitOpen } from "./metrics";
import { logger } from "./logger";
import { bumpContentVersion } from "./cache";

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
  // Timeouts: fail fast instead of letting requests hang when DB is slow/down
  connectTimeout: 5_000,
  queueLimit: 50,
  enableKeepAlive: true,
});

export type Row = Record<string, unknown>;

/**
 * Circuit breaker around every DB call: after `threshold` consecutive
 * failures the breaker opens for `openMs` and calls fail immediately
 * (CircuitOpenError) instead of piling up connections on a dead database.
 * State is visible at /api/admin/metrics.
 */
const BREAKER = { consecutive: 0, openedAt: 0, threshold: 5, openMs: 10_000 };

export class CircuitOpenError extends Error {
  constructor() {
    super("Database unavailable — failing fast (circuit open)");
    this.name = "CircuitOpenError";
  }
}

export function breakerState() {
  const open =
    BREAKER.consecutive >= BREAKER.threshold && Date.now() - BREAKER.openedAt < BREAKER.openMs;
  return {
    state: open ? "open" : "closed",
    consecutiveFailures: BREAKER.consecutive,
    threshold: BREAKER.threshold,
    openMs: BREAKER.openMs,
  };
}

function breakerIsOpen(): boolean {
  if (BREAKER.consecutive < BREAKER.threshold) return false;
  if (Date.now() - BREAKER.openedAt >= BREAKER.openMs) {
    BREAKER.consecutive = 0; // half-open: allow one probe
    return false;
  }
  return true;
}

function breakerSuccess() {
  BREAKER.consecutive = 0;
}

function breakerFailure() {
  BREAKER.consecutive++;
  if (BREAKER.consecutive === BREAKER.threshold) {
    BREAKER.openedAt = Date.now();
    recordCircuitOpen();
    logger.error("db circuit opened", { consecutiveFailures: BREAKER.consecutive });
  }
}

async function timed<T>(sql: string, fn: () => Promise<T>): Promise<T> {
  if (breakerIsOpen()) throw new CircuitOpenError();
  const label = sql.trim().replace(/\s+/g, " ").slice(0, 60);
  const t0 = performance.now();
  try {
    const v = await fn();
    recordDb(performance.now() - t0, true);
    breakerSuccess();
    return v;
  } catch (e) {
    recordDb(performance.now() - t0, false);
    breakerFailure();
    logger.error("db query failed", { label, err: String(e) });
    throw e;
  }
}

export async function query<T = Row>(
  sql: string,
  params?: Record<string, unknown> | unknown[]
): Promise<T[]> {
  return timed(sql, async () => {
    const [rows] = await pool.query(sql, params as never);
    return rows as T[];
  });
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
  return timed(sql, async () => {
    const [result] = await pool.query(sql, params as never);
    // any write invalidates every cached read (content-version bump)
    if (/^\s*(INSERT|UPDATE|DELETE|REPLACE)\b/i.test(sql)) bumpContentVersion();
    return result as ResultSetHeader;
  });
}

export function toNum(v: unknown): number | null {
  if (v === null || v === undefined) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

export default pool;
