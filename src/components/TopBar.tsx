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
        <p className="flex flex-wrap items-center justify-end gap-x-2 gap-y-1">
          {/* Round 11 (mobile): language group ko ek nowrap unit banaya, warna 4 locales
              3 lines me bhatke aur separator bullets line ke end me latak gate. */}
          <span className="flex flex-nowrap items-center gap-2">
            {APP_LOCALES.map((l, i) => (
              <span key={l} className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => switchLocale(l)}
                  className={`cursor-pointer whitespace-nowrap hover:underline ${locale === l ? "underline" : ""}`}
                >
                  {LOCALE_LABELS[l]}
                </button>
                {i < APP_LOCALES.length - 1 && <span aria-hidden>|</span>}
              </span>
            ))}
          </span>
          {/* Quick links sirf `sm` se upar — phone par yahi teeno links header ke
              hamburger menu me already maujood hain. */}
          <span className="hidden flex-nowrap items-center gap-2 sm:flex">
            <span aria-hidden>•</span>
            <Link href="/allotment" className="whitespace-nowrap hover:underline">
              {t("nav.allotment")}
            </Link>
            <span aria-hidden>•</span>
            <Link href="/performance" className="whitespace-nowrap hover:underline">
              {t("nav.performance")}
            </Link>
            <span aria-hidden>•</span>
            <Link href="/calendar" className="whitespace-nowrap hover:underline">
              {t("nav.calendar")}
            </Link>
          </span>
        </p>
      </div>
    </div>
  );
}
