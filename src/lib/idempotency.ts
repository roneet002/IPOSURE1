/**
 * Idempotency-Key support for mutating admin APIs (free, in-memory).
 * A client retries with the same key within TTL get the stored first result
 * instead of creating a duplicate row. Per-process (single-node deploy).
 */

type Stored = { status: number; body: unknown; at: number };

const store = new Map<string, Stored>();
const TTL_MS = 10 * 60_000;
const MAX = 2_000;

export function idempotencyGet(key: string): Stored | null {
  const s = store.get(key);
  if (!s) return null;
  if (Date.now() - s.at > TTL_MS) {
    store.delete(key);
    return null;
  }
  return s;
}

export function idempotencySet(key: string, status: number, body: unknown) {
  if (store.size > MAX) store.clear();
  store.set(key, { status, body, at: Date.now() });
}

export function idempotencyStats() {
  return { keys: store.size };
}
