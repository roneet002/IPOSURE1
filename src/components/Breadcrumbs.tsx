"use client";

import { Link } from "@/i18n/navigation";
import { useI18n } from "./I18nProvider";
import { translateText } from "@/lib/i18n/dictionaries";

/**
 * The one breadcrumb bar the tools pages use (ported from AajKaMarket). Labels come from the
 * caller and pass through the language dictionary on the way out, so an English row still
 * translates.
 */
export default function Breadcrumbs({ items }: { items: { name: string; href?: string }[] }) {
  const { locale, t } = useI18n();
  return (
    <nav aria-label={t("common.breadcrumb")} className="text-xs text-gray-500 mb-3">
      <ol className="flex flex-wrap items-center gap-1">
        <li>
          <Link href="/" className="hover:text-orange-600">
            {t("common.home")}
          </Link>
        </li>
        {items.map((item, index) => {
          const last = index === items.length - 1;
          return (
            <li key={`${item.name}-${index}`} className="flex items-center gap-1">
              <span aria-hidden className="text-gray-300">
                /
              </span>
              {item.href && !last ? (
                <Link href={item.href} className="hover:text-orange-600">
                  {translateText(locale, item.name)}
                </Link>
              ) : (
                <span aria-current={last ? "page" : undefined} className="text-gray-700">
                  {translateText(locale, item.name)}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
