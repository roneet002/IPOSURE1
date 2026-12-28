import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  /* config options here */
  // gzip compression for self-hosted `next start` (Brotli is applied
  // automatically by free CDNs — Vercel/Cloudflare — in front of the app)
  compress: true,
  poweredByHeader: false,
  // Tailwind v4 ab postcss.config.mjs se chalta hai (dev + prod dono),
  // isliye yahan alag turbopack CSS loader rule ki zaroorat nahi.
};

export default withNextIntl(nextConfig);
