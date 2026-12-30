import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { buildMetadata } from "@/lib/seo";
import { getCalendarMonth } from "@/lib/queries";
import { safe } from "@/lib/safe";
import { monthName } from "@/lib/format";
import PageHero from "@/components/PageHero";
import IpoCalendar from "@/components/IpoCalendar";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale });
  return buildMetadata(locale, t("pages.calendar.title"), t("pages.calendar.subtitle"), "/calendar");
}

export default async function CalendarPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ year?: string; month?: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const q = await searchParams;

  const now = new Date();
  const year = q.year ? Number.parseInt(q.year, 10) : now.getFullYear();
  const monthRaw = q.month ? Number.parseInt(q.month, 10) : now.getMonth() + 1;
  const month = Number.isFinite(monthRaw) && monthRaw >= 1 && monthRaw <= 12 ? monthRaw : now.getMonth() + 1;

  const calendarR = await safe(() => getCalendarMonth(year, month), { events: [], days: {} });

  return (
    <main>
      <PageHero
        eyebrow={t("sections.calendar.eyebrow")}
        title={t("pages.calendar.title")}
        subtitle={t("pages.calendar.subtitle")}
        secKey="sec.page.calendar"
        locale={locale}
      />
      <section className="bg-soft py-10 sm:py-14 border-b border-line">
        <div className="container-site">
          <p className="font-bold text-lg text-ink mb-4">
            {monthName(year, month, locale)}
          </p>
          <IpoCalendar surface="table" initialYear={year} initialMonth={month} initialDays={calendarR.data.days} />
        </div>
      </section>
    </main>
  );
}
