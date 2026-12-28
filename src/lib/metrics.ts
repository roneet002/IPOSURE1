/**
 * In-process latency metrics: ring buffer of DB-query durations + counters.
 * Exposed (admin-only) at /api/admin/metrics as p50/p95/p99 — free p95
 * monitoring without any paid APM. Request-level p95 is available from the
 * structured access logs emitted by src/middleware.ts (`dur` field).
 */

const RING = 1_000;
const dbSamples: number[] = [];
let dbCursor = 0;
let dbCount = 0;
let dbErrors = 0;
let circuitOpens = 0;

/** Request-level samples (method, path, status, ms) recorded by withApi(). */
type ReqSample = { m: string; path: string; status: number; ms: number };
const reqSamples: ReqSample[] = [];
let reqCursor = 0;
let reqCount = 0;
let reqErrors = 0;

export function recordRequest(m: string, path: string, status: number, ms: number) {
  reqSamples[reqCursor] = { m, path, status, ms };
  reqCursor = (reqCursor + 1) % RING;
  reqCount++;
  if (status >= 500) reqErrors++;
}

export function requestMetrics() {
  const n = Math.min(reqCount, RING);
  const filled = reqSamples.slice(0, n);
  const sorted = filled.map((s) => s.ms).sort((a, b) => a - b);
  const byRoute = new Map<string, number[]>();
  for (const s of filled) {
    const key = `${s.m} ${s.path}`;
    const arr = byRoute.get(key);
    if (arr) arr.push(s.ms);
    else byRoute.set(key, [s.ms]);
  }
  const routes = [...byRoute.entries()]
    .map(([route, samples]) => ({
      route,
      count: samples.length,
      p95Ms: percentile(samples.sort((a, b) => a - b), 95),
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);
  return {
    requests: reqCount,
    serverErrors: reqErrors,
    p50Ms: percentile(sorted, 50),
    p95Ms: percentile(sorted, 95),
    p99Ms: percentile(sorted, 99),
    sampleWindow: n,
    topRoutes: routes,
  };
}

export function recordDb(ms: number, ok: boolean) {
  dbSamples[dbCursor] = ms;
  dbCursor = (dbCursor + 1) % RING;
  dbCount++;
  if (!ok) dbErrors++;
}

export function recordCircuitOpen() {
  circuitOpens++;
}

function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length));
  return Math.round(sorted[idx] * 100) / 100;
}

export function dbMetrics() {
  const filled = dbSamples.slice(0, dbCount < RING ? dbCount : RING).sort((a, b) => a - b);
  const sum = filled.reduce((a, b) => a + b, 0);
  return {
    queries: dbCount,
    errors: dbErrors,
    errorRate: dbCount ? Math.round((dbErrors / dbCount) * 10000) / 10000 : 0,
    avgMs: filled.length ? Math.round((sum / filled.length) * 100) / 100 : 0,
    p50Ms: percentile(filled, 50),
    p95Ms: percentile(filled, 95),
    p99Ms: percentile(filled, 99),
    maxMs: filled.length ? filled[filled.length - 1] : 0,
    sampleWindow: Math.min(dbCount, RING),
    circuitOpens,
  };
}
