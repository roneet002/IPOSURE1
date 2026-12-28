#!/usr/bin/env node
/**
 * Integration smoke test (free, no deps): hits the RUNNING app and asserts
 * status codes + response shapes for the critical public surfaces.
 *
 *   npm run smoke            # against http://localhost:3001
 *   SMOKE_BASE=https://… npm run smoke
 */
const BASE = process.env.SMOKE_BASE || "http://localhost:3001";

let failures = 0;
const check = (name, cond, extra = "") => {
  if (cond) console.log(`PASS ${name}`);
  else {
    failures++;
    console.error(`FAIL ${name} ${extra}`);
  }
};

async function get(pathname) {
  const res = await fetch(BASE + pathname, { redirect: "manual" });
  return res;
}

const pages = ["/en", "/en/open-ipos", "/en/upcoming-ipos", "/en/performance", "/en/calendar", "/en/tools", "/en/podcast", "/sitemap.xml", "/robots.txt"];
for (const p of pages) {
  const res = await get(p);
  check(`GET ${p} → 200`, res.status === 200, `(got ${res.status})`);
}

// paginated API envelope
const pag = await (await get("/api/public/ipos?page=1&pageSize=5")).json();
check("API pagination envelope", Array.isArray(pag.items) && pag.page === 1 && pag.pageSize === 5 && typeof pag.pages === "number", JSON.stringify(pag).slice(0, 120));

// back-compat: no page param → plain array
const plain = await (await get("/api/public/ipos?status=open")).json();
check("API back-compat array", Array.isArray(plain), typeof plain);

// auth guard on admin metrics
const metrics = await get("/api/admin/metrics");
check("admin metrics requires auth (401)", metrics.status === 401, `(got ${metrics.status})`);

// request-id header propagated from middleware
const api = await get("/api/public/settings");
check("X-Request-Id header present", !!api.headers.get("x-request-id"), "(missing)");

// 404 handling
const nf = await get("/en/this-page-does-not-exist");
check("unknown page → 404", nf.status === 404, `(got ${nf.status})`);

// rate limit: hammer login beyond the 8/min bucket
let saw429 = false;
for (let i = 0; i < 12; i++) {
  const r = await fetch(BASE + "/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "ratelimit@test.invalid", password: "x" }),
  });
  if (r.status === 429) saw429 = true;
}
check("login rate limit triggers 429", saw429, "(no 429 seen)");

console.log(failures === 0 ? "\nSMOKE: all checks passed" : `\nSMOKE: ${failures} check(s) FAILED`);
process.exit(failures === 0 ? 0 : 1);
