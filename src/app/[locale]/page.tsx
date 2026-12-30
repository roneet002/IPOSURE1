import { setRequestLocale } from "next-intl/server";
import {
  getSettings, pickLocale, getOpenIpos, getUpcomingIpos, getRecentlyClosed,
  getPerformances, getNews, getPodcasts, getFaqs, getLearnArticles,
  getCalendarMonth, getHomeStats, getGlossary,
} from "@/lib/queries";
import { safe } from "@/lib/safe";
import { visibleOn } from "@/lib/surfaces";
import { isOff } from "@/lib/switches";
import { siteContentFrom } from "@/lib/api";
import { newsCats } from "@/lib/news";
import { todayISTKey } from "@/lib/format";
import HomeClient from "@/components/HomeClient";
import SubscriptionSection from "@/components/SubscriptionSection";
import AllotmentChecker from "@/components/AllotmentChecker";
import IpoCalendar from "@/components/IpoCalendar";
import PerformanceSection from "@/components/PerformanceSection";
import NewsCards from "@/components/NewsCards";
import PodcastSection from "@/components/PodcastSection";
import ToolsSection from "@/components/ToolsSection";
import GuidesHub from "@/components/GuidesHub";
import FaqHome from "@/components/FaqHome";
import GlossarySteps from "@/components/GlossarySteps";
import CalcNewsletter from "@/components/CalcNewsletter";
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
      safe(() => getCalendarMonth(year, month, "home"), { events: [], days: {} }),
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

  // Admin → Settings → Page Sections: `sec.home.<id>.show` = 0 likhne par wo section home par nahi dikhega.
  const off = (id: string) => isOff(pickLocale(settings, `sec.home.${id}.show`, locale));
  // News pill labels — Admin → Settings → "News category labels" (`news.cat.*`).
  const cats = newsCats(siteContentFrom(settings, locale));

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
        {!off("s4") && <SubscriptionSection ipos={visibleOn(mainboard, "home", "subscription")} />}
        {!off("s5") && <AllotmentChecker ipos={visibleOn(closedR.data, "home", "allotment")} />}
        {!off("s6") && <IpoCalendar initialYear={year} initialMonth={month} initialDays={calR.data.days} />}
        {!off("s7") && <PerformanceSection ipos={visibleOn(performances, "home", "performance")} />}
        {!off("s8") && <NewsCards items={newsR.data} cats={cats} />}
        {!off("s9") && <PodcastSection youtube={podR.data.youtube} instagram={podR.data.instagram} limit={3} />}
        {!off("tools") && <ToolsSection locale={normalizeLocale(locale) ?? "en"} />}
        {!off("guides") && <GuidesHub articles={learnR.data} />}
        {!off("faq") && <FaqHome faqs={faqR.data} />}
        {!off("glossary") && <GlossarySteps terms={glossR.data} />}
        {!off("calc") && <CalcNewsletter />}
      </div>
    </main>
  );
}
