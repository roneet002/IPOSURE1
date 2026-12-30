import { setRequestLocale } from "next-intl/server";
import {
  getSettings, pickLocale, getOpenIpos, getUpcomingIpos, getRecentlyClosed,
  getPerformances, getNews, getPodcasts, getFaqs, getLearnArticles,
  getCalendarMonth, getHomeStats, getGlossary,
} from "@/lib/queries";
import { safe } from "@/lib/safe";
import { todayISTKey } from "@/lib/format";
import HomeClient from "@/components/HomeClient";
import SubscriptionSection from "@/components/SubscriptionSection";
import AllotmentChecker from "@/components/AllotmentChecker";
import IpoCalendar from "@/components/IpoCalendar";
import PerformanceSection from "@/components/PerformanceSection";
import NewsCards from "@/components/NewsCards";
import PodcastSection from "@/components/PodcastSection";
import BasicsFaq from "@/components/BasicsFaq";
import ToolsSection from "@/components/ToolsSection";
import GuidesHub from "@/components/GuidesHub";
import GlossarySteps from "@/components/GlossarySteps";
import CalcPodcast from "@/components/CalcPodcast";
import { normalizeLocale } from "@/lib/i18n/config";

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;

  const [settingsR, openR, upcomingR, closedR, perfR, newsR, podR, faqR, learnR, calR, statsR, glossR] =
    await Promise.all([
      safe(getSettings, {} as Record<string, string>),
      safe(getOpenIpos, []),
      safe(getUpcomingIpos, []),
      safe(() => getRecentlyClosed(8), []),
      safe(getPerformances, []),
      safe(getNews, []),
      safe(getPodcasts, { youtube: [], instagram: [] }),
      safe(getFaqs, []),
      safe(() => getLearnArticles("basics"), []),
      safe(() => getCalendarMonth(year, month), { events: [], days: {} }),
      safe(getHomeStats, {
        openCount: 0,
        topSubscription: { value: null, ipo: null },
        bestListingGain: { value: null, ipo: null },
        largestIssue: { value: null, ipo: null },
      }),
      safe(getGlossary, []),
    ]);

  const settings = settingsR.data;
  // Design positioning: sirf Mainboard IPO home sections me (No SME).
  const mb = (list: typeof openR.data) => list.filter((i) => i.category === "mainboard");
  const openIpos = mb(openR.data);
  const upcoming = mb(upcomingR.data);
  // "Allotment Out" cards: close ho chuka, allotment date aa gayi, listing abhi nahi.
  const todayIST = todayISTKey();
  const allotted = mb(closedR.data).filter(
    (i) => i.status !== "listed" && i.allotment_date !== null && i.allotment_date.slice(0, 10) <= todayIST
  );
  const performances = perfR.data;
  const mainboard = [...openIpos, ...upcoming];
  const trending = [...mainboard]
    .sort((a, b) => (b.sub_total ?? -1) - (a.sub_total ?? -1))
    .slice(0, 4);
  const highlight =
    [...openIpos].filter((i) => i.issue_size_cr !== null).sort((a, b) => (b.issue_size_cr ?? 0) - (a.issue_size_cr ?? 0))[0] ?? null;

  return (
    <main>
      <HomeClient
        heroTitle={pickLocale(settings, "hero_title", locale) || "Har Mainboard IPO."}
        heroSubtitle={
          pickLocale(settings, "hero_subtitle", locale) ||
          "Full data — par apne Red-Yellow-White design me. Sirf Mainboard IPO. No SME. Roz updated price band, lot size, subscription aur listing."
        }
        stats={{
          openNow: statsR.data.openCount,
          topSub: statsR.data.topSubscription,
          bestListing: statsR.data.bestListingGain,
          largestIssue: statsR.data.largestIssue,
        }}
        mainboard={mainboard}
        open={openIpos}
        upcoming={upcoming}
        trending={trending}
        highlight={highlight}
        allotted={allotted}
        today={todayIST}
      />

      <div className="container-site space-y-10 pb-12">
        <SubscriptionSection ipos={mainboard} />
        <AllotmentChecker ipos={closedR.data} />
        <IpoCalendar initialYear={year} initialMonth={month} initialDays={calR.data.days} />
        <PerformanceSection ipos={performances} />
        <NewsCards items={newsR.data} />
        <PodcastSection youtube={podR.data.youtube} instagram={podR.data.instagram} limit={3} />
        <ToolsSection locale={normalizeLocale(locale) ?? "en"} />
        <BasicsFaq basics={learnR.data} faqs={faqR.data} />
        <GuidesHub articles={learnR.data} />
        <GlossarySteps terms={glossR.data} />
        <CalcPodcast episode={podR.data.youtube[0] ?? podR.data.instagram[0] ?? null} />
      </div>
    </main>
  );
}
