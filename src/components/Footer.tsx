"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

/**
 * IPOSURE1 black centered footer: yellow wordmark, link row, disclaimer.
 */
export default function Footer({
  disclaimer,
}: {
  disclaimer?: string;
  contactEmail?: string;
  socials?: Record<string, string>;
}) {
  const t = useTranslations("footer");
  const links = [
    { href: "/about", label: "About" },
    { href: "/privacy", label: t("privacy") },
    { href: "/terms", label: t("terms") },
    { href: "/contact", label: t("contact") },
    { href: "/open-ipos", label: t("ipoList") },
    { href: "/performance", label: t("performance") },
    { href: "/allotment", label: t("allotment") },
    { href: "/calendar", label: t("calendar") },
  ];

  return (
    <footer className="bg-[#1a1a1a] py-10 text-center">
      <div className="container-site">
        <p className="text-[20px] font-extrabold tracking-tight text-cta">
          MoneyNaama<span className="text-cta">.</span>
        </p>
        <p className="mt-3 flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 text-[13px] font-semibold text-[#a3a3a3]">
          {links.map((l, i) => (
            <span key={l.href} className="flex items-center gap-1.5">
              {i > 0 && <span aria-hidden>•</span>}
              <Link href={l.href} className="hover:text-white hover:underline">
                {l.label}
              </Link>
            </span>
          ))}
        </p>
        <p className="mx-auto mt-3 max-w-3xl text-[12px] leading-relaxed text-[#a3a3a3]">
          {disclaimer || t("disclaimer")}
        </p>
      </div>
    </footer>
  );
}
