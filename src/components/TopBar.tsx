"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { fmtDateShort } from "@/lib/format";

/**
 * Patli maroon LIVE bar (design ke top par): left me live line,
 * right me language switcher + quick links.
 */
export default function TopBar() {
  const t = useTranslations();
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const today = fmtDateShort(new Date().toISOString(), locale);

  const switchLocale = (l: string) => router.replace(pathname, { locale: l });

  return (
    <div className="bg-deep text-white">
      <div className="container-site flex flex-wrap items-center justify-between gap-2 py-2 text-[11px] font-semibold">
        <p className="flex items-center gap-1.5">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-cta" aria-hidden />
          {t("one.liveLine")} • {today} • {t("one.liveUpdated")}
        </p>
        <p className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => switchLocale("en")}
            className={`cursor-pointer hover:underline ${locale === "en" ? "underline" : ""}`}
          >
            English
          </button>
          <span aria-hidden>|</span>
          <button
            type="button"
            onClick={() => switchLocale("hi")}
            className={`cursor-pointer hover:underline ${locale === "hi" ? "underline" : ""}`}
          >
            हिंदी
          </button>
          <span aria-hidden>•</span>
          <Link href="/allotment" className="hover:underline">
            {t("nav.allotment")}
          </Link>
          <span aria-hidden>•</span>
          <Link href="/performance" className="hover:underline">
            {t("nav.performance")}
          </Link>
          <span aria-hidden>•</span>
          <Link href="/calendar" className="hover:underline">
            {t("nav.calendar")}
          </Link>
        </p>
      </div>
    </div>
  );
}
