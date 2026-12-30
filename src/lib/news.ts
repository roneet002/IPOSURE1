import type { NewsItem } from "./types";

/** Category pill labels + pill colors, shared by home cards, listing and detail. */
export type NewsCats = Record<NewsItem["category"], { label: string; short: string; cls: string }>;

export const NEWS_CAT: NewsCats = {
  ipo: { label: "IPO NEWS", short: "IPO", cls: "bg-[#fee2e2] text-[#991b1b]" },
  finance: { label: "FINANCE NEWS", short: "Finance", cls: "bg-[#fef3c7] text-[#854d0e]" },
  market: { label: "MARKET NEWS", short: "Market", cls: "bg-[#fee2e2] text-[#991b1b]" },
};

/**
 * News pill labels admin se badalte hain: Settings → Site copy → "News category labels"
 * (`news.cat.ipo`, `news.short.ipo` …). `getSiteContent(locale)` ka map pass karo;
 * khaali value ho to neeche ka default hi chalta rahega.
 */
export function newsCats(content: Record<string, string>): NewsCats {
  const out = {} as NewsCats;
  for (const key of Object.keys(NEWS_CAT) as NewsItem["category"][]) {
    const base = NEWS_CAT[key];
    const label = String(content[`news.cat.${key}`] ?? "").trim();
    const short = String(content[`news.short.${key}`] ?? "").trim();
    out[key] = { cls: base.cls, label: label || base.label, short: short || base.short };
  }
  return out;
}

/** HTML se plain text (word-count / topics nikaalne ke liye). */
export function stripHtml(html: string | null | undefined): string {
  if (!html) return "";
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

/** ~200 words/min reading speed, floor 2 min (cards par "x min read"). */
export function readMinutes(content: string | null, excerpt?: string | null): number {
  const words = stripHtml(content || excerpt || "").split(" ").filter(Boolean).length;
  return Math.max(2, Math.round(words / 200));
}

/** Content ke h2–h4 headings = "Topics:" line ke liye (detail page). */
export function extractTopics(content: string | null, max = 6): string[] {
  if (!content) return [];
  const out: string[] = [];
  const re = /<h[2-4][^>]*>([\s\S]*?)<\/h[2-4]>/gi;
  let m: RegExpExecArray | null;
  while ((m = re.exec(content)) !== null && out.length < max) {
    const text = stripHtml(m[1]);
    if (text && !out.includes(text)) out.push(text);
  }
  return out;
}
