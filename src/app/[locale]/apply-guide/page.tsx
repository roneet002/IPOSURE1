import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { buildMetadata } from "@/lib/seo";
import PageHero from "@/components/PageHero";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale });
  return buildMetadata(
    locale,
    t("pages.applyGuide.title"),
    t("pages.applyGuide.subtitle"),
    "/apply-guide"
  );
}

export default async function ApplyGuidePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const ag = (k: string) => t(`applyGuide.${k}`);
  const one = (k: string) => t(`one.${k}`);

  const before = [ag("before1"), ag("before2"), ag("before3"), ag("before4"), ag("before5")];
  const steps = [
    { n: 1, title: one("step1t"), d: ag("s1d"), tip: ag("s1tip") },
    { n: 2, title: one("step2t"), d: ag("s2d"), tip: ag("s2tip") },
    { n: 3, title: one("step3t"), d: ag("s3d"), tip: ag("s3tip") },
    { n: 4, title: one("step4t"), d: ag("s4d"), tip: ag("s4tip") },
  ];

  return (
    <main>
      <PageHero
        eyebrow={ag("eyebrow")}
        title={t("pages.applyGuide.title")}
        subtitle={t("pages.applyGuide.subtitle")}
        secKey="sec.page.applyGuide"
        locale={locale}
      />

      <section className="bg-soft py-10 sm:py-14 border-b border-line">
        <div className="container-site space-y-8">
          <p className="text-[14px] leading-relaxed text-[#525252] break-words">{ag("intro")}</p>

          {/* ---- before you apply checklist ---- */}
          <div className="card-y p-6">
            <h2 className="text-[17px] font-bold text-ink break-words">{ag("beforeTitle")}</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {before.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-mint text-mint-ink" aria-hidden>
                    <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <path d="m5 13 4 4L19 7" />
                    </svg>
                  </span>
                  <span className="text-[13px] leading-relaxed text-[#525252] break-words">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* ---- 4 detailed steps ---- */}
          <div className="space-y-4">
            {steps.map((s) => (
              <div key={s.n} className="card-y p-6">
                <div className="flex items-start gap-4">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-brand font-serif text-[17px] font-bold text-cta">
                    {s.n}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-[16px] font-bold text-ink break-words">{s.title}</h3>
                    <p className="mt-2 text-[13.5px] leading-relaxed text-[#525252] break-words">{s.d}</p>
                    <p className="mt-3 rounded-[10px] bg-soft px-4 py-2.5 text-[12.5px] leading-relaxed text-goldink break-words">
                      <b className="text-brand">Tip:</b> {s.tip}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* ---- important note ---- */}
          <div className="rounded-2xl bg-[#241a12] p-6">
            <h2 className="text-[16px] font-bold text-white break-words">{ag("noteTitle")}</h2>
            <p className="mt-2 text-[13px] leading-relaxed text-neutral-300 break-words">{ag("note")}</p>
          </div>
        </div>
      </section>
    </main>
  );
}
