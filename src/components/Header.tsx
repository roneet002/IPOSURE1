"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import BrandLogo from "./BrandLogo";
import { useSettings, useSiteText } from "./SettingsContext";
import { parseLinkLines } from "@/lib/switches";

/** Built-in menu (labels messages JSON `nav.*` se — admin `msg.nav.<key>` se badal sakta he). */
const NAV = [
  { href: "/", key: "home" },
  { href: "/open-ipos", key: "ipoList" },
  { href: "/upcoming-ipos", key: "upcomingIpo" },
  { href: "/performance", key: "performance" },
  { href: "/allotment", key: "allotment" },
  { href: "/calendar", key: "calendar" },
  { href: "/tools", key: "tools" },
  { href: "/news", key: "news" },
];

/**
 * IPOSURE1 white header: black+red wordmark, nav, red "Live IPO" pill.
 * Admin → Settings → Site copy: `nav.tagline` (logo ke niche), `nav.links`
 * (har line `Label | /path` — bharne par yahi menu use hota he), `nav.cta` (red button).
 */
export default function Header() {
  const t = useTranslations("nav");
  const settings = useSettings();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const tagline = useSiteText("nav.tagline", "MAINBOARD IPO • INDIA • NEWS • ALLOTMENT");
  const ctaLabel = useSiteText("nav.cta", t("liveIpo"));
  const adminLinks = parseLinkLines(settings["nav.links"]);
  const links = adminLinks.length ? adminLinks : NAV.map((n) => ({ href: n.href, label: t(n.key) }));

  const isActive = (href: string) => pathname === href || (href !== "/" && pathname.startsWith(href));

  return (
    <header className="sticky top-0 z-40 border-b-2 border-brand bg-white">
      <div className="container-site flex h-[72px] items-center justify-between gap-4">
        <Link href="/" className="leading-none">
          <BrandLogo />
          <span className="mt-1 block text-[9px] font-bold tracking-[0.22em] text-[#9a9a9a]">
            {tagline}
          </span>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex" aria-label="main">
          {links.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={`text-[13px] font-bold transition hover:text-brand ${isActive(n.href) ? "text-brand" : "text-[#333]"}`}
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link href="/open-ipos" className="btn-red hidden sm:inline-flex">
            {ctaLabel} →
          </Link>
          <button
            type="button"
            aria-label={t("menu")}
            onClick={() => setOpen(!open)}
            className="flex h-9 w-9 cursor-pointer flex-col items-center justify-center gap-1 rounded-md border border-cline lg:hidden"
          >
            <span className="block h-[2px] w-4 bg-ink" />
            <span className="block h-[2px] w-4 bg-ink" />
            <span className="block h-[2px] w-4 bg-ink" />
          </button>
        </div>
      </div>

      {open && (
        <nav className="border-t border-cline bg-white px-4 py-3 lg:hidden" aria-label="mobile">
          {links.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              onClick={() => setOpen(false)}
              className={`block py-2 text-[13px] font-bold ${isActive(n.href) ? "text-brand" : "text-[#333]"}`}
            >
              {n.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
