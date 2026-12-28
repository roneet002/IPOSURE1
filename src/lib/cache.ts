/**
 * In-process TTL cache (free, zero-dependency).
 *
 * Why not Redis: this app runs as a single Node process on free hosting and
 * Redis would need a separate server process + a paid/managed instance on
 * most free tiers. This module gives the same call-site API shape
 * (`cached(key, ttl, fn)`) so swapping to Redis later is a one-file change:
 * replace the Map below with an ioredis client and keep the exports.
 *
 * Limits: per-instance only (no cross-process sharing) — acceptable while
 * the deployment is a single stateless-ish node; see DOCS/PRODUCTION-READY.md.
 */

type Entry = { value: unknown; expiresAt: number };

const store = new Map<string, Entry>();
const MAX_ENTRIES = 500;

const stats = { hits: 0, misses: 0, sets: 0, evictions: 0 };

export function cacheStats() {
  return { ...stats, size: store.size };
}

function evictIfNeeded() {
  while (store.size > MAX_ENTRIES) {
    const oldest = store.keys().next().value;
    if (oldest === undefined) break;
    store.delete(oldest);
    stats.evictions++;
  }
}

export function cacheGet<T>(key: string): T | undefined {
  const entry = store.get(key);
  if (!entry) {
    stats.misses++;
    return undefined;
  }
  if (entry.expiresAt < Date.now()) {
    store.delete(key);
    stats.misses++;
    return undefined;
  }
  stats.hits++;
  return entry.value as T;
}

export function cacheSet<T>(key: string, value: T, ttlMs: number): T {
  store.set(key, { value, expiresAt: Date.now() + ttlMs });
  stats.sets++;
  evictIfNeeded();
  return value;
}

export function cacheDelete(keyOrPrefix: string) {
  if (store.has(keyOrPrefix)) {
    store.delete(keyOrPrefix);
    return;
  }
  for (const k of store.keys()) if (k.startsWith(keyOrPrefix)) store.delete(k);
}

export function cacheClear() {
  store.clear();
}

/** Get-or-compute with TTL. Concurrent misses de-dupe via an in-flight promise. */
const inflight = new Map<string, Promise<unknown>>();

export async function cached<T>(key: string, ttlMs: number, fn: () => Promise<T>): Promise<T> {
  const k = `v${contentVersion}:${key}`;
  const hit = cacheGet<T>(k);
  if (hit !== undefined) return hit;
  const pending = inflight.get(k);
  if (pending) return pending as Promise<T>;
  const p = fn()
    .then((v) => {
      cacheSet(k, v, ttlMs);
      return v;
    })
    .finally(() => inflight.delete(k));
  inflight.set(k, p);
  return p;
}

/** Default TTL for DB-backed reads (settings, lists). */
export const TTL = {
  settings: 60_000,
  list: 30_000,
  detail: 60_000,
} as const;

/**
 * Content version: every successful DB write bumps it and all cache keys
 * include it, so admin edits invalidate every cached read immediately
 * (no per-table invalidation bookkeeping needed).
 */
let contentVersion = 0;

export function bumpContentVersion() {
  contentVersion++;
}

export function cacheVersion() {
  return contentVersion;
}
