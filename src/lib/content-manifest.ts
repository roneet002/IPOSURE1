/**
 * Page-wise / section-wise configurable content ka manifest.
 * Admin → Settings → "Page Sections" me isi manifest se EN+HI fields render hoti hain,
 * aur public pages `sec.*` settings keys ko override ki tarah padhte hain
 * (fallback = messages JSON).
 */
export interface SectionField {
  key: string;
  label: string;
  /** true = sirf ek input (locale pair nahi), jaise CTA link URL */
  single?: boolean;
}

export interface SectionGroup {
  page: string;
  section: string;
  fields: SectionField[];
}

const home = (n: number, name: string): SectionGroup => ({
  page: "Home",
  section: `${n}. ${name}`,
  fields: [
    { key: `sec.home.s${n}.title`, label: "Title" },
    { key: `sec.home.s${n}.sub`, label: "Subtitle" },
    { key: `sec.home.s${n}.content`, label: "Extra content line" },
    { key: `sec.home.s${n}.cta_label`, label: "CTA button label" },
    { key: `sec.home.s${n}.cta_href`, label: "CTA link (URL)", single: true },
  ],
});

const page = (id: string, name: string): SectionGroup => ({
  page: name,
  section: "Page hero",
  fields: [
    { key: `sec.page.${id}.eyebrow`, label: "Eyebrow" },
    { key: `sec.page.${id}.title`, label: "Title" },
    { key: `sec.page.${id}.sub`, label: "Subtitle" },
    { key: `sec.page.${id}.content`, label: "Extra content line" },
    { key: `sec.page.${id}.cta_label`, label: "CTA button label" },
    { key: `sec.page.${id}.cta_href`, label: "CTA link (URL)", single: true },
  ],
});

export const CONTENT_MANIFEST: SectionGroup[] = [
  home(1, "Mainboard IPO List"),
  home(2, "Open IPO"),
  home(3, "Upcoming IPO"),
  home(4, "IPO GMP Today"),
  home(5, "IPO Subscription Status"),
  home(6, "IPO Allotment Status"),
  home(7, "IPO Calendar"),
  home(8, "Listed IPO Performance"),
  home(9, "IPO News & Updates"),
  home(10, "IPO Podcast"),
  home(11, "IPO Basics + FAQ"),
  page("openIpos", "Open IPOs page"),
  page("upcomingIpos", "Upcoming IPOs page"),
  page("gmp", "GMP page"),
  page("allotment", "Allotment page"),
  page("calendar", "Calendar page"),
  page("performance", "Performance page"),
  page("recentlyListed", "Recently Listed page"),
  page("gmpGuide", "GMP Guide page"),
  page("news", "News page"),
  page("podcast", "Podcast page"),
  page("basics", "Basics page"),
  page("faq", "FAQ page"),
  page("glossary", "Glossary page"),
  page("about", "About page"),
  page("contact", "Contact page"),
  page("privacy", "Privacy page"),
  page("terms", "Terms page"),
];

/** API allowlist ke liye: valid `sec.*` override key pattern. */
export const SECTION_KEY_RE =
  /^sec\.(home\.s\d+|page\.[a-zA-Z]+)\.((title|sub|eyebrow|content|cta_label)\.(en|hi)|cta_href)$/;
