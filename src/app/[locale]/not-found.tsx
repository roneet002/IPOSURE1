import { getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";

export default async function NotFound() {
  const t = await getTranslations({ locale: routing.defaultLocale, namespace: "pages" });
  return (
    <main>
      <section className="bg-white border-b border-line">
        <div className="container-site py-16 sm:py-24 text-center">
          <p className="eyebrow text-brand">404</p>
          <h1 className="font-black tracking-tight text-[clamp(1.8rem,4vw,2.8rem)] leading-[1.18] text-[#111] mt-2">
            {t("notFound.title")}
          </h1>
          <p className="text-sm sm:text-base text-muted mt-3">{t("notFound.subtitle")}</p>
          <Link href="/" className="btn-brand mt-6 inline-block">{t("notFound.back")} →</Link>
        </div>
      </section>
    </main>
  );
}
