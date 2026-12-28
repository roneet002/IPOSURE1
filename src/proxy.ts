import createMiddleware from "next-intl/middleware";
import { NextRequest, NextResponse } from "next/server";
import { routing } from "@/i18n/routing";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { logger } from "@/lib/logger";

const intlMiddleware = createMiddleware(routing);

export default function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const id = (req.headers.get("x-request-id") || crypto.randomUUID()).slice(0, 36);

  // ---- API: rate limiting + request-id propagation (runs before any handler) ----
  if (pathname.startsWith("/api")) {
    const ip = clientIp(req.headers);
    if (pathname === "/api/auth/login" && req.method === "POST") {
      const rl = rateLimit(`login:${ip}`, 8, 60_000);
      if (!rl.ok) {
        logger.warn("rate-limit login", { ip, retryAfterSec: rl.retryAfterSec });
        return NextResponse.json(
          { error: "Too many login attempts — please try again in a minute" },
          { status: 429, headers: { "Retry-After": String(rl.retryAfterSec), "X-Request-Id": id } }
        );
      }
    }
    if (pathname === "/api/public/subscribe" && req.method === "POST") {
      const rl = rateLimit(`subscribe:${ip}`, 5, 60_000);
      if (!rl.ok) {
        return NextResponse.json(
          { error: "Too many subscribe attempts — please try again later" },
          { status: 429, headers: { "Retry-After": String(rl.retryAfterSec), "X-Request-Id": id } }
        );
      }
    }
    const rl = rateLimit(`api:${ip}`, 240, 60_000);
    if (!rl.ok) {
      logger.warn("rate-limit api", { ip, pathname, retryAfterSec: rl.retryAfterSec });
      return NextResponse.json(
        { error: "Rate limit exceeded — slow down and retry" },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSec), "X-Request-Id": id } }
      );
    }
    const reqHeaders = new Headers(req.headers);
    reqHeaders.set("x-request-id-internal", id);
    const res = NextResponse.next({ request: { headers: reqHeaders } });
    res.headers.set("X-Request-Id", id);
    return res;
  }

  // Admin area: protect every page except login.
  if (pathname.startsWith("/admin") && pathname !== "/admin/login") {
    const token = req.cookies.get("moneynaama_token")?.value;
    if (!token) {
      const url = req.nextUrl.clone();
      url.pathname = "/admin/login";
      url.search = "";
      return NextResponse.redirect(url);
    }
  }

  // Locale routing for public pages (skip admin/api/assets/_next).
  if (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/_next") ||
    pathname === "/opengraph-image" ||
    pathname === "/twitter-image" ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }
  return intlMiddleware(req);
}

export const config = {
  matcher: ["/((?!_next|favicon.ico|robots.txt|sitemap.xml|.*\\..*).*)"],
};
