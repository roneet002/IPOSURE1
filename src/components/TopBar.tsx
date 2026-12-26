"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { APP_LOCALES, LOCALE_LABELS } from "@/lib/locales";

/**
 * Patli maroon LIVE bar (design ke top par): left me live line,
 * right me language switcher + quick links. `today` server par IST me compute
 * hota hai (layout.tsx) taaki live par visitor ke timezone se date na badle.
 */
export default function TopBar({ today }: { today: string }) {
  const t = useTranslations();
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  const switchLocale = (l: string) => router.replace(pathname, { locale: l });

  return (
    <div className="bg-deep text-white">
      <div className="container-site flex flex-wrap items-center justify-between gap-2 py-2 text-[11px] font-semibold">
        <p className="flex items-center gap-1.5">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-cta" aria-hidden />
          {t("one.liveLine")} • {today} • {t("one.liveUpdated")}
        </p>
        <p className="flex flex-wrap items-center gap-2">
          {APP_LOCALES.map((l, i) => (
            <span key={l} className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => switchLocale(l)}
                className={`cursor-pointer hover:underline ${locale === l ? "underline" : ""}`}
              >
                {LOCALE_LABELS[l]}
              </button>
              {i < APP_LOCALES.length - 1 && <span aria-hidden>|</span>}
            </span>
          ))}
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
