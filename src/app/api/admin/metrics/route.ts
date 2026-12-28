import { withApi, requireAuth, fail, ok } from "@/lib/api-helpers";
import { dbMetrics, requestMetrics } from "@/lib/metrics";
import { cacheStats, cacheVersion } from "@/lib/cache";
import { breakerState } from "@/lib/db";
import { rateLimitStats } from "@/lib/rate-limit";
import { idempotencyStats } from "@/lib/idempotency";

/**
 * Admin-only live ops dashboard (free p95 monitoring, no paid APM):
 * request + DB latency percentiles, circuit-breaker state, cache hit-rate,
 * rate-limit and idempotency counters, process health.
 */
async function GET_handler() {
  const auth = await requireAuth({ minRole: "admin" });
  if (auth.error) return fail(auth.error, auth.status);
  return ok({
    process: {
      uptimeSec: Math.round(process.uptime()),
      memoryMb: Math.round(process.memoryUsage().rss / 1048576),
      node: process.version,
      env: process.env.NODE_ENV,
    },
    requests: requestMetrics(),
    db: dbMetrics(),
    breaker: breakerState(),
    cache: { ...cacheStats(), contentVersion: cacheVersion() },
    rateLimit: rateLimitStats(),
    idempotency: idempotencyStats(),
  });
}

export const GET = () => withApi(undefined, "GET", GET_handler);
