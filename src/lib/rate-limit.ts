/**
 * Free in-memory token-bucket rate limiter (no Redis, no paid service).
 * Per-process: on a single-node deploy this is exact; behind multiple
 * instances each node enforces its own bucket (documented limitation).
 */

type Bucket = { tokens: number; updatedAt: number };

const buckets = new Map<string, Bucket>();
const MAX_BUCKETS = 5_000;

export type RateLimitResult = {
  ok: boolean;
  remaining: number;
  retryAfterSec: number;
};

/**
 * @param key      bucket identity, e.g. `login:${ip}` or `api:${ip}`
 * @param limit    max requests per window
 * @param windowMs window length in milliseconds
 */
export function rateLimit(key: string, limit: number, windowMs: number): RateLimitResult {
  const now = Date.now();
  let b = buckets.get(key);
  if (!b) {
    if (buckets.size > MAX_BUCKETS) buckets.clear(); // crude GC under abuse
    b = { tokens: limit, updatedAt: now };
    buckets.set(key, b);
  }
  const refill = ((now - b.updatedAt) / windowMs) * limit;
  b.tokens = Math.min(limit, b.tokens + refill);
  b.updatedAt = now;
  if (b.tokens >= 1) {
    b.tokens -= 1;
    return { ok: true, remaining: Math.floor(b.tokens), retryAfterSec: 0 };
  }
  const retryAfterSec = Math.ceil((windowMs / limit) * (1 - b.tokens) / 1000);
  return { ok: false, remaining: 0, retryAfterSec: Math.max(1, retryAfterSec) };
}

export function rateLimitStats() {
  return { buckets: buckets.size };
}

/** Client IP best-effort from proxy headers (Vercel/Cloudflare/nginx). */
export function clientIp(headers: Headers): string {
  return (
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headers.get("x-real-ip") ||
    "unknown"
  );
}
