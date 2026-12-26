import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { buildMetadata } from "@/lib/seo";
import { getPodcasts } from "@/lib/queries";
import { safe } from "@/lib/safe";
import PageHero from "@/components/PageHero";
import PodcastSection from "@/components/PodcastSection";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale });
  return buildMetadata(locale, t("pages.podcast.title"), t("pages.podcast.subtitle"), "/podcast");
}

export default async function PodcastPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  const podcastsR = await safe(getPodcasts, { youtube: [], instagram: [] });
  const podcasts = podcastsR.data;

  return (
    <main>
      <PageHero
        eyebrow={t("sections.podcast.eyebrow")}
        title={t("pages.podcast.title")}
        subtitle={t("pages.podcast.subtitle")}
        secKey="sec.page.podcast"
        locale={locale}
      />
      <section className="bg-white py-10 sm:py-14 border-b border-line overflow-x-clip">
        <div className="container-site">
          <PodcastSection youtube={podcasts.youtube} instagram={podcasts.instagram} modal />
        </div>
      </section>
    </main>
  );
}
