import test from "node:test";
import assert from "node:assert/strict";
import { cacheSet, cacheGet, cached, bumpContentVersion, cacheClear } from "../src/lib/cache";
import { rateLimit } from "../src/lib/rate-limit";
import { hashPassword, verifyPassword, needsUpgrade } from "../src/lib/password";
import { idempotencySet, idempotencyGet } from "../src/lib/idempotency";
import { recordDb, dbMetrics } from "../src/lib/metrics";
import { mergeDetailJson, DETAIL_JSON_MAX } from "../src/lib/admin";

test("cache: set/get + ttl miss", () => {
  cacheClear();
  cacheSet("a", 1, 1000);
  assert.equal(cacheGet("a"), 1);
  cacheSet("gone", 1, -1);
  assert.equal(cacheGet("gone"), undefined);
});

test("cache: cached() de-dupes and content-version invalidates", async () => {
  cacheClear();
  let calls = 0;
  const v1 = await cached("k", 60_000, async () => {
    calls++;
    return 42;
  });
  await cached("k", 60_000, async () => {
    calls++;
    return 43;
  });
  assert.equal(v1, 42);
  assert.equal(calls, 1, "second call must hit cache");
  bumpContentVersion();
  const v2 = await cached("k", 60_000, async () => {
    calls++;
    return 44;
  });
  assert.equal(v2, 44);
  assert.equal(calls, 2, "write must invalidate cache");
});

test("rate limit: bucket empties then blocks", () => {
  for (let i = 0; i < 3; i++) assert.equal(rateLimit("t1", 3, 60_000).ok, true);
  const blocked = rateLimit("t1", 3, 60_000);
  assert.equal(blocked.ok, false);
  assert.ok(blocked.retryAfterSec >= 1);
});

test("password: argon2id hash/verify + legacy bcrypt detection", async () => {
  const h = await hashPassword("secret123");
  assert.ok(h.startsWith("$argon2id$"), "hash must be argon2id encoded");
  assert.equal(await verifyPassword("secret123", h), true);
  assert.equal(await verifyPassword("wrong-pass", h), false);
  assert.equal(needsUpgrade(h), false);
  assert.equal(needsUpgrade("$2b$10$N9qo8uLOickgx2ZMRZoMye"), true);
  assert.equal(await verifyPassword("x", "$2b$10$not-a-real-hash"), false);
});

test("idempotency: stored result replays", () => {
  idempotencySet("k1", 201, { id: 7 });
  const hit = idempotencyGet("k1");
  assert.equal(hit?.status, 201);
  assert.deepEqual(hit?.body, { id: 7 });
  assert.equal(idempotencyGet("missing"), null);
});

test("metrics: p95 of 1..100 is 96 (0-based nearest-rank)", () => {
  for (let i = 1; i <= 100; i++) recordDb(i, true);
  const m = dbMetrics();
  assert.equal(m.p95Ms, 96);
  assert.equal(m.errors, 0);
});

test("detail_json: absent key keeps row, blank clears, invalid errors", () => {
  // body me key hi na ho -> purana content bahal
  assert.deepEqual(mergeDetailJson(undefined, '{"lots":[]}'), { value: '{"lots":[]}' });
  // khaali -> null (public page ke blocks hide)
  assert.deepEqual(mergeDetailJson("   ", '{"a":1}'), { value: null });
  // valid object -> re-stringified (whitespace nikal jaata he)
  assert.deepEqual(mergeDetailJson('{ "a" : 1 }', null), { value: '{"a":1}' });
  // corrupt / galat type / oversize -> error, DB tak kachra nahi pahunchta
  assert.ok("error" in mergeDetailJson("{oops", '{"a":1}'));
  assert.ok("error" in mergeDetailJson("[1,2]", '{"a":1}'));
  assert.ok("error" in mergeDetailJson("x".repeat(DETAIL_JSON_MAX + 1), null));
});
