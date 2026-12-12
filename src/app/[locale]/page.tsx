import { setRequestLocale } from "next-intl/server";
import {
  getSettings, pickLocale, getOpenIpos, getUpcomingIpos, getRecentlyClosed,
  getPerformances, getGmpTable, getNews, getPodcasts, getFaqs, getLearnArticles,
  getCalendarMonth, getHomeStats,
} from "@/lib/queries";
import { safe } from "@/lib/safe";
import HomeClient from "@/components/HomeClient";
import GmpTable from "@/components/GmpTable";
import SubscriptionSection from "@/components/SubscriptionSection";
import AllotmentChecker from "@/components/AllotmentChecker";
import IpoCalendar from "@/components/IpoCalendar";
import PerformanceSection from "@/components/PerformanceSection";
import NewsCards from "@/components/NewsCards";
import PodcastSection from "@/components/PodcastSection";
import BasicsFaq from "@/components/BasicsFaq";

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;

  const [settingsR, openR, upcomingR, closedR, perfR, gmpR, newsR, podR, faqR, learnR, calR, statsR] =
    await Promise.all([
      safe(getSettings, {} as Record<string, string>),
      safe(getOpenIpos, []),
      safe(getUpcomingIpos, []),
      safe(getRecentlyClosed, []),
      safe(getPerformances, []),
      safe(getGmpTable, []),
      safe(getNews, []),
      safe(getPodcasts, { featured: null, episodes: [] }),
      safe(getFaqs, []),
      safe(() => getLearnArticles("basics"), []),
      safe(() => getCalendarMonth(year, month), { events: [], days: {} }),
      safe(getHomeStats, {
        openCount: 0,
        topSubscription: { value: null, ipo: null },
        bestListingGain: { value: null, ipo: null },
        highestGmp: { value: null, ipo: null },
      }),
    ]);

  const settings = settingsR.data;
  // Design positioning: sirf Mainboard IPO home sections me (No SME).
  const mb = (list: typeof openR.data) => list.filter((i) => i.category === "mainboard");
  const openIpos = mb(openR.data);
  const upcoming = mb(upcomingR.data);
  const performances = perfR.data;
  const mainboard = [...openIpos, ...upcoming];
  const trending = [...mainboard]
    .sort((a, b) => (b.gmp ?? -1) - (a.gmp ?? -1))
    .slice(0, 4);
  const highlight =
    [...openIpos].filter((i) => i.gmp !== null).sort((a, b) => (b.gmp ?? 0) - (a.gmp ?? 0))[0] ?? null;

  return (
    <main>
      <HomeClient
        heroTitle={pickLocale(settings, "hero_title", locale) || "Har Mainboard IPO."}
        heroSubtitle={
          pickLocale(settings, "hero_subtitle", locale) ||
          "Chittorgarh / IPOWatch jaisa full data — par apne Red-Yellow-White design me. Sirf Mainboard IPO. No SME. Roz updated price band, lot size, GMP, subscription aur listing."
        }
        stats={{
          openNow: statsR.data.openCount,
          topSub: statsR.data.topSubscription,
          bestListing: statsR.data.bestListingGain,
          highestGmp: statsR.data.highestGmp,
        }}
        mainboard={mainboard}
        open={openIpos}
        upcoming={upcoming}
        trending={trending}
        highlight={highlight}
      />

      <div className="container-site space-y-10 pb-12">
        <GmpTable ipos={gmpR.data} updatedLabel={pickLocale(settings, "gmp_updated_label", locale)} />
        <SubscriptionSection ipos={mainboard} />
        <AllotmentChecker ipos={closedR.data} />
        <IpoCalendar initialYear={year} initialMonth={month} initialDays={calR.data.days} />
        <PerformanceSection ipos={performances} />
        <NewsCards items={newsR.data} />
        <PodcastSection featured={podR.data.featured} episodes={podR.data.episodes} />
        <BasicsFaq basics={learnR.data} faqs={faqR.data} />
      </div>
    </main>
  );
}
