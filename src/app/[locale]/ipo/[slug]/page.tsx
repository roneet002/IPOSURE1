import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { buildMetadata } from "@/lib/seo";
import { getIpoBySlug, getTimeline, getOpenIpos, getUpcomingIpos } from "@/lib/queries";
import { safe } from "@/lib/safe";
import { fmtPrice, fmtPct, fmtDate, fmtDateTime, todayISTKey } from "@/lib/format";
import { stripHtml } from "@/lib/richtext";
import RichContent from "@/components/RichContent";
import PageHero from "@/components/PageHero";
import IpoLogo from "@/components/IpoLogo";
import {
  ContactCards,
  DetailTabs,
  DocumentsCard,
  FinancialsCard,
  IpoFaqsCard,
  IpoKeyValues,
  IssueCard,
  LotSizeCard,
  PeersCard,
  PromoterObjectivesCard,
  ReservationCard,
  SubscriptionDetails,
  SubscriptionStatusCard,
  ValuationsCard,
  availableSections,
} from "@/components/IpoDetailBlocks";
import JsonLd from "@/components/JsonLd";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const ipoR = await safe(() => getIpoBySlug(slug), null);
  const ipo = ipoR.data;
  const title = ipo ? `${ipo.name} IPO — Price Band, Allotment & Listing | MoneyNaama` : "IPO Details";
  return buildMetadata(
    locale,
    title,
    ipo?.about ? stripHtml(ipo.about) : "Full details of this IPO — price band, lot size, subscription, allotment and listing performance.",
    `/ipo/${slug}`
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="card p-4">
      <p className="text-[11px] font-extrabold tracking-widest text-muted uppercase">{label}</p>
      <p className="font-bold text-[15px] text-ink mt-1.5">{value}</p>
    </div>
  );
}

/** Deep-dive value formatters (null par dash — slot kabhi khaali nahi chhodte). */
function pct(v: number | null): string {
  return v !== null ? `${parseFloat(v.toFixed(1))}%` : "—";
}
function cr(v: number | null): string {
  return v !== null ? `₹${parseFloat(v.toFixed(1))} Cr` : "—";
}
/** Sirf number ("310.2") — ddFinNote ke message me ₹ + Cr pehle se likhe hein. */
function crNum(v: number | null): string {
  return v !== null ? String(parseFloat(v.toFixed(1))) : "—";
}
function margin(rev: number | null, prof: number | null): string {
  return rev !== null && prof !== null && rev > 0 ? `${((prof / rev) * 100).toFixed(1)}%` : "—";
}

/** Strengths / Risks newline-separated list block (Screener-style analysis). */
function ListBlock({ title, text, tone }: { title: string; text: string | null; tone: "good" | "bad" }) {
  const lines = (text ?? "").split("\n").map((s) => s.trim()).filter(Boolean);
  return (
    <div className="card p-5 min-w-0">
      <p className="text-[13px] font-bold uppercase tracking-wide text-ink">{title}</p>
      <ul className="mt-3 space-y-2">
        {lines.length === 0 ? (
          <li className="text-[12.5px] text-muted">—</li>
        ) : (
          lines.map((line, i) => (
            <li key={i} className="flex items-start gap-2 text-[12.5px] leading-relaxed text-[#525252]">
              <span
                aria-hidden
                className={`mt-1.5 size-1.5 shrink-0 rounded-full ${tone === "good" ? "bg-[#16a34a]" : "bg-brand"}`}
              />
              <span className="min-w-0 break-words">{line}</span>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}

/** Reference page ki alternate white/cream band. */
function Band({ tone, children }: { tone: "white" | "soft"; children: React.ReactNode }) {
  return (
    <section className={`${tone === "white" ? "bg-white" : "bg-soft"} py-8 border-b border-line`}>
      <div className="container-site">{children}</div>
    </section>
  );
}

export default async function IpoDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const td = (key: string, values?: Record<string, string | number>) => t(`ipoDetail.${key}`, values);

  const [ipoR, openR, upcomingR] = await Promise.all([
    safe(() => getIpoBySlug(slug), null),
    safe(getOpenIpos, []),
    safe(getUpcomingIpos, []),
  ]);

  const ipo = ipoR.data;
  if (!ipo) notFound();

  const timeline = await safe(() => getTimeline(ipo.id), []).then((r) => r.data);

  const related = [...openR.data, ...upcomingR.data].filter((i) => i.id !== ipo.id).slice(0, 3);

  /**
   * Admin → IPOs → Edit ke "IPO Detail Page" fieldset ka data (`ipos.detail_json`).
   * Block ka data na ho to uska section render nahi hota; jo blocks hain wo reference
   * screenshot ke order me aate hain.
   */
  const detail = ipo.detail;
  const today = todayISTKey();
  const hasDetails =
    (detail?.keyValues?.length ?? 0) + (detail?.lots?.length ?? 0) + (detail?.documents?.length ?? 0) > 0;
  const hasPromoters = Boolean(detail?.promotersText || detail?.objectives?.length);
  const hasContacts = Boolean(detail?.companyContact || detail?.registrarContact || detail?.faqs?.length);

  const ipoJsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: `${ipo.name} IPO`,
    description: stripHtml(ipo.about),
    startDate: ipo.open_date ?? undefined,
    endDate: ipo.listing_date ?? undefined,
    location: { "@type": "Place", name: "Mainboard / SME" },
    organizer: { "@type": "Organization", name: ipo.name },
  };

  return (
    <main>
      <PageHero eyebrow={ipo.industry ?? "IPO"} title={`${ipo.name} IPO`} subtitle={ipo.about ? stripHtml(ipo.about) : undefined} parent={{ href: "/open-ipos", label: "IPOs" }} />

      {/* ---- issue card (min. investment + 6 meta + lifecycle stepper) + section tabs ---- */}
      <Band tone="white">
        <p className="mb-3 inline-block rounded-full border border-line bg-soft px-3 py-1 text-[11px] font-bold text-muted">
          {td("updatedPill", { at: fmtDateTime(ipo.updated_at ?? today, locale) })}
        </p>
        <IssueCard ipo={ipo} locale={locale} td={td} today={today} />
        <div className="mt-4">
          <DetailTabs td={td} available={availableSections(detail)} />
        </div>
      </Band>

      {/* ---- subscription multiples + listing performance ---- */}
      <Band tone="soft">
        <div className="grid lg:grid-cols-[1.35fr_1fr] gap-4 items-start">
          {detail?.subscription?.length ? (
            <SubscriptionDetails detail={detail} name={ipo.name} td={td} />
          ) : (
            /* fallback: detail_json me subscription na ho to 4-box subscription summary */
            <div className="card p-5 sm:p-6">
              <p className="eyebrow text-brand">{td("subscription")}</p>
              <div className="grid grid-cols-4 gap-2 mt-3 text-center">
                {(
                  [
                    [td("qib"), ipo.sub_qib],
                    [td("nii"), ipo.sub_nii],
                    [td("rii"), ipo.sub_rii],
                    [td("total"), ipo.sub_total],
                  ] as [string, number | null][]
                ).map(([label, val]) => (
                  <div key={label} className="bg-white border border-line rounded-lg p-2">
                    <p className="text-[10px] font-extrabold text-muted uppercase">{label}</p>
                    <p className="font-bold text-sm text-ink mt-0.5">
                      {val !== null ? `${val.toFixed(2)}×` : "—"}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* performance (listed) */}
          <div className="card p-5 sm:p-6">
            <p className="eyebrow text-brand">{td("listingDate")} • PERFORMANCE</p>
            {ipo.perf_issue_price !== null ? (
              <div className="grid grid-cols-2 gap-3 mt-3">
                <div>
                  <p className="text-[11px] font-extrabold text-muted uppercase">Issue price</p>
                  <p className="font-bold text-lg text-ink">{fmtPrice(ipo.perf_issue_price)}</p>
                </div>
                <div>
                  <p className="text-[11px] font-extrabold text-muted uppercase">Listing price</p>
                  <p className="font-bold text-lg text-ink">{fmtPrice(ipo.perf_listing_price)}</p>
                </div>
                <div>
                  <p className="text-[11px] font-extrabold text-muted uppercase">Listing gain</p>
                  <p className={`font-bold text-lg ${(ipo.perf_listing_gain_pct ?? 0) >= 0 ? "text-gain" : "text-loss"}`}>
                    {fmtPct(ipo.perf_listing_gain_pct)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] font-extrabold text-muted uppercase">Current price</p>
                  <p className="font-bold text-lg text-ink">{fmtPrice(ipo.perf_current_price)}</p>
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted font-semibold mt-2">{t("common.noData")}</p>
            )}
          </div>
        </div>
      </Band>

      {/* ---- IPO details (KV) + market lot size + documents ---- */}
      {hasDetails && (
        <Band tone="white">
          <div className="grid lg:grid-cols-[1.4fr_1fr] gap-4 items-start">
            <IpoKeyValues detail={detail!} name={ipo.name} td={td} />
            <div className="space-y-4">
              <LotSizeCard detail={detail!} td={td} />
              <DocumentsCard detail={detail!} name={ipo.name} td={td} />
            </div>
          </div>
        </Band>
      )}

      {/* ---- reservation of issue (table + pie) ---- */}
      {detail?.reservation?.length ? (
        <Band tone="soft">
          <ReservationCard detail={detail} name={ipo.name} td={td} />
        </Band>
      ) : null}

      {/* ---- day-by-day subscription status + applications ---- */}
      {detail?.statusDays?.length ? (
        <Band tone="white">
          <SubscriptionStatusCard detail={detail} name={ipo.name} td={td} />
        </Band>
      ) : null}

      {/* ---- valuations + financials (charts), warna deep-dive Fact grids ---- */}
      <Band tone="soft">
        <div className="space-y-4">
          {detail?.valuations ? (
            <ValuationsCard detail={detail} name={ipo.name} td={td} />
          ) : (
            <div>
              <p className="font-bold text-lg text-ink">{td("valuationTitle")}</p>
              <div className="mt-4 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <Fact label={t("one.ddPe")} value={ipo.pe_ratio !== null ? `${parseFloat(ipo.pe_ratio.toFixed(1))}x` : "—"} />
                <Fact label={t("one.ddPromoterPre")} value={pct(ipo.promoter_pre)} />
                <Fact label={t("one.ddPromoterPost")} value={pct(ipo.promoter_post)} />
                <Fact label={td("ratingLabel")} value={ipo.rating !== null ? `${parseFloat(ipo.rating.toFixed(1))}/5` : "—"} />
                <Fact label={t("one.ddFresh")} value={cr(ipo.fresh_issue_cr)} />
                <Fact label={t("one.ddOfs")} value={cr(ipo.ofs_cr)} />
                <Fact label={t("one.ddIssueSize")} value={cr(ipo.issue_size_cr)} />
                <Fact
                  label={t("one.ddPriceBand")}
                  value={ipo.price_min !== null ? `${fmtPrice(ipo.price_min)} – ${fmtPrice(ipo.price_max)}` : "—"}
                />
              </div>
              <p className="mt-3 text-[12.5px] leading-relaxed text-muted break-words">
                {t("one.ddValNote", {
                  pe: ipo.pe_ratio !== null ? `${parseFloat(ipo.pe_ratio.toFixed(1))}x` : "—",
                  band: ipo.price_min !== null ? `${fmtPrice(ipo.price_min)}–${fmtPrice(ipo.price_max)}` : "—",
                })}
              </p>
            </div>
          )}

          {detail?.financials?.length ? (
            <FinancialsCard detail={detail} name={ipo.name} td={td} />
          ) : (
            <div>
              <p className="font-bold text-lg text-ink">{td("financialsTitle")}</p>
              <div className="mt-4 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <Fact label={t("one.ddRevenue")} value={cr(ipo.revenue_cr)} />
                <Fact label={t("one.ddProfit")} value={cr(ipo.profit_cr)} />
                <Fact label={t("one.ddMargin")} value={margin(ipo.revenue_cr, ipo.profit_cr)} />
                <Fact label={t("one.ddIssueSize")} value={cr(ipo.issue_size_cr)} />
              </div>
              <p className="mt-3 text-[12.5px] leading-relaxed text-muted break-words">
                {t("one.ddFinNote", {
                  revenue: crNum(ipo.revenue_cr),
                  profit: crNum(ipo.profit_cr),
                  margin: margin(ipo.revenue_cr, ipo.profit_cr),
                })}
              </p>
            </div>
          )}
        </div>
      </Band>

      {/* about + timeline + details */}
      <Band tone="white">
        {/* id: home IPO Deep-Dive ka "About" tab isi block par land karta he */}
        <div id="about" className="grid scroll-mt-24 lg:grid-cols-[1fr_1fr] gap-8">
          <div>
            <p className="font-bold text-lg text-ink">{td("about")}</p>
            <RichContent html={ipo.about} className="text-sm leading-relaxed text-ink/85 mt-2" />
            <div className="grid grid-cols-2 gap-3 mt-5">
              <Fact label={td("industry")} value={ipo.industry ?? "—"} />
              <Fact label={td("registrar")} value={ipo.registrar ?? "—"} />
              <div className="card p-4 col-span-2">
                <p className="text-[11px] font-extrabold tracking-widest text-muted uppercase">{td("website")}</p>
                {ipo.website ? (
                  <a
                    href={ipo.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-[15px] text-brand hover:underline break-all mt-1.5 inline-block"
                  >
                    {ipo.website.replace(/^https?:\/\//, "")}
                  </a>
                ) : (
                  <p className="font-bold text-[15px] text-ink mt-1.5">—</p>
                )}
              </div>
            </div>
          </div>

          <div>
            <p className="font-bold text-lg text-ink">{td("timeline")}</p>
            <ol className="mt-4">
              {timeline.length > 0
                ? timeline.map((step, idx) => (
                    <li key={step.id} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <span
                          className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black shrink-0 ${
                            step.step_status === "done"
                              ? "bg-gain text-white"
                              : "bg-soft border border-line text-muted"
                          }`}
                        >
                          {step.step_no}
                        </span>
                        {idx < timeline.length - 1 && <span className="w-px h-8 bg-line" aria-hidden />}
                      </div>
                      <div className="pb-5">
                        <p className="font-bold text-sm text-ink">{step.step_name}</p>
                        <p className="text-xs text-muted mt-0.5">{step.step_desc}</p>
                        {step.done_date && (
                          <p className="text-[11px] font-bold text-gain mt-1">{fmtDate(step.done_date, locale)}</p>
                        )}
                      </div>
                    </li>
                  ))
                : (
                    <li>
                      <p className="text-sm font-semibold text-muted">{t("common.noData")}</p>
                    </li>
                  )}
            </ol>
          </div>
        </div>
      </Band>

      {/* ---- promoters + issue objectives + peers comparison ---- */}
      {(hasPromoters || detail?.peers?.length) && (
        <Band tone="soft">
          <div className="space-y-4">
            {hasPromoters ? <PromoterObjectivesCard detail={detail!} name={ipo.name} td={td} /> : null}
            {detail?.peers?.length ? <PeersCard detail={detail} name={ipo.name} td={td} /> : null}
          </div>
        </Band>
      )}

      {/* ---- strengths vs risks ---- */}
      <Band tone="white">
        {/* id: home IPO Deep-Dive ka "Strengths vs Risks" tab isi block par land karta he */}
        <div id="strengths-risks" className="scroll-mt-24">
          <p className="font-bold text-lg text-ink">{td("strengthsRisksTitle")}</p>
          <div className="mt-4 grid md:grid-cols-2 gap-4">
            <ListBlock title={t("one.ddStrengths")} text={ipo.strengths} tone="good" />
            <ListBlock title={t("one.ddRisks")} text={ipo.risks} tone="bad" />
          </div>
        </div>
      </Band>

      {/* ---- company / registrar contacts + IPO FAQs ---- */}
      {hasContacts && (
        <Band tone="soft">
          <div className="space-y-4">
            <ContactCards detail={detail!} td={td} />
            {detail?.faqs?.length ? <IpoFaqsCard detail={detail} name={ipo.name} td={td} /> : null}
          </div>
        </Band>
      )}

      {/* related */}
      {related.length > 0 && (
        <section className="bg-soft py-10 border-b border-line">
          <div className="container-site">
            <p className="font-bold text-lg text-ink mb-4">Related IPOs</p>
            <div className="grid sm:grid-cols-3 gap-3">
              {related.map((r) => (
                <Link key={r.id} href={`/ipo/${r.slug}`} className="card p-4 hover:border-brand/40 transition-colors">
                  <div className="flex items-center gap-2.5">
                    <IpoLogo ipo={r} size={32} />
                    <div>
                      <p className="font-bold text-sm text-ink">{r.name}</p>
                      <p className="text-[11px] text-muted font-semibold">
                        {r.price_min !== null && r.price_max !== null
                          ? `${fmtPrice(r.price_min)} – ${fmtPrice(r.price_max)}`
                          : "—"}
                      </p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <div className="bg-white py-6 border-b border-line">
        <div className="container-site">
          <Link href="/open-ipos" className="btn-ghost">← {td("back")}</Link>
        </div>
      </div>

      <JsonLd data={ipoJsonLd} />
    </main>
  );
}
