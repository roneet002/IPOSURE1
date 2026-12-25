"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";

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
 * IPOSURE1 white header: black+red wordmark, 7-item nav, red "Live IPO" pill.
 */
export default function Header(_props: { announcement?: string }) {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isActive = (href: string) => pathname === href || (href !== "/" && pathname.startsWith(href));

  return (
    <header className="sticky top-0 z-40 border-b-2 border-brand bg-white">
      <div className="container-site flex h-[72px] items-center justify-between gap-4">
        <Link href="/" className="leading-none">
          <span className="text-[24px] font-extrabold tracking-tight text-ink">
            Money<span className="text-brand">Naama.</span>
          </span>
          <span className="mt-1 block text-[9px] font-bold tracking-[0.22em] text-[#9a9a9a]">
            MAINBOARD IPO • INDIA • NEWS • ALLOTMENT
          </span>
        </Link>

        <nav className="hidden items-center gap-6 lg:flex" aria-label="main">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={`text-[13px] font-bold transition hover:text-brand ${isActive(n.href) ? "text-brand" : "text-[#333]"}`}
            >
              {t(n.key)}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link href="/open-ipos" className="btn-red hidden sm:inline-flex">
            {t("liveIpo")} →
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
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              onClick={() => setOpen(false)}
              className={`block py-2 text-[13px] font-bold ${isActive(n.href) ? "text-brand" : "text-[#333]"}`}
            >
              {t(n.key)}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
