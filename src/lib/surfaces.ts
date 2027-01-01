/**
 * "Kahan dikhega" — har wo jagah ka registry jahan ek IPO UI par dikhta he.
 *
 * Admin → IPOs → Edit ke block 0 me isi registry se checkbox render hote he, aur public
 * side (home sections, IPO detail page ke blocks, listing pages ki tables) isi se filter
 * karta he. Id ek baar yahan likh do to admin + public dono ko mil jata he — label badalna
 * ho to sirf yahi badalna he, kisi page me chhupa hua string nahi.
 *
 * Store shape (`ipos.detail_json`):
 *   { "hide": { "home": ["calendar"], "detail": ["peers"], "table": ["directory"] } }
 * Chhupa hua id hi list me jata he, dikhaane ke liye kuch nahi likhte — isliye purani 16
 * rows (hide ke bina) automatically "har jagah visible" rehti he, koi migration nahi.
 */
import type { IpoDetail } from "./types";

export type SurfaceGroup = "home" | "detail" | "table";

export interface Surface {
  id: string;
  /** Admin checkbox ka label. */
  label: string;
  /** Ye section kis data se banta he — admin me chhota hint. */
  needs?: string;
}

export interface SurfaceGroupDef {
  group: SurfaceGroup;
  /** Admin fieldset ka heading. */
  title: string;
  note: string;
  surfaces: Surface[];
}

export const SURFACE_GROUPS: SurfaceGroupDef[] = [
  {
    group: "home",
    title: "Home page sections",
    note: "Uncheck = is IPO ko us home section se nikaal do.",
    surfaces: [
      { id: "hero", label: "Hero — trending chips + Highlight card", needs: "stats & search card" },
      { id: "open", label: "Open IPO (live cards grid)", needs: "status = open / allotment out" },
      { id: "deepdive", label: "IPO Deep-Dive (tabs)", needs: "deep-dive columns + detail blocks" },
      { id: "mainboard", label: "Mainboard IPO List (table)", needs: "category = mainboard" },
      { id: "upcoming", label: "Upcoming IPO (table)", needs: "open date aage he" },
      { id: "subscription", label: "IPO Subscription Status", needs: "subscriptions row" },
      { id: "allotment", label: "IPO Allotment Status", needs: "close + allotment date" },
      { id: "calendar", label: "IPO Calendar", needs: "open/close/allotment/listing dates" },
      { id: "performance", label: "Listed IPO Performance", needs: "performances row" },
    ],
  },
  {
    group: "detail",
    title: "IPO detail page blocks",
    note: "/ipo/<slug> page — block na chaho to off kar do, data bhara ho to bhi chalega.",
    surfaces: [
      { id: "issue", label: "Issue card (min investment + dates stepper)" },
      { id: "objective", label: "Objective of the IPO", needs: "block 8 · Issue objectives" },
      { id: "subscription", label: "Subscription Details (category bars)" },
      { id: "listingPerf", label: "Listing Performance card", needs: "performances row" },
      { id: "details", label: "IPO Details (key-value card)", needs: "block 2 · Terms" },
      { id: "lots", label: "Market Lot Size", needs: "block 3 · Lot ladder" },
      { id: "documents", label: "IPO Documents", needs: "block 3 · Documents" },
      { id: "reservation", label: "IPO Reservation (table + pie)", needs: "block 4 · Categories" },
      { id: "status", label: "Subscription Status (day-wise)", needs: "block 5 · Days" },
      { id: "valuations", label: "Valuations", needs: "block 6" },
      { id: "financials", label: "Financials chart", needs: "block 7" },
      { id: "about", label: "About + industry/registrar/website" },
      { id: "timeline", label: "Allotment timeline", needs: "block 9 · steps" },
      { id: "promoters", label: "Promoter(s)", needs: "block 8 · Promoter text/holding" },
      { id: "peers", label: "Peers Comparison", needs: "block · Peers" },
      { id: "strengths", label: "Strengths vs Risks", needs: "deep-dive lists" },
      { id: "contacts", label: "Company + Registrar contacts", needs: "block · contacts" },
      { id: "faqs", label: "IPO FAQs", needs: "block · FAQs" },
      { id: "related", label: "Related IPOs strip" },
    ],
  },
  {
    group: "table",
    title: "Other pages — tables & cards",
    note: "Listing pages ki tables yahan se control hoti hain.",
    surfaces: [
      { id: "openIpos", label: "/open-ipos table" },
      { id: "upcomingIpos", label: "/upcoming-ipos cards" },
      { id: "allotment", label: "/allotment checker + recently closed" },
      { id: "performance", label: "/performance table" },
      { id: "recentlyListed", label: "/recently-listed table" },
      { id: "calendar", label: "/calendar page" },
      { id: "directory", label: "/ipo-directory table" },
    ],
  },
];

/** Admin UI ko pehle se chhupa hua id dikhane ke liye: group -> id[] (unknown id bhi wapas). */
export function hiddenIds(detail: IpoDetail | null | undefined, group: SurfaceGroup): string[] {
  const raw = detail?.hide?.[group];
  return Array.isArray(raw) ? raw.map(String) : [];
}

/** Ek specific surface par ye IPO chhupa he ya nahi. */
export function isHidden(
  detail: IpoDetail | null | undefined,
  group: SurfaceGroup,
  id: string
): boolean {
  return hiddenIds(detail, group).includes(id);
}

/**
 * List me se us surface ke liye chhupe items nikaal do.
 * IPO rows aur calendar events dono me `detail` hota he, isliye ek hi helper dono chala deta
 * he. (detail_json na ho / kharab ho to `detail` null — tab kuch nahi chhupata.)
 */
export function visibleOn<T extends { detail?: IpoDetail | null }>(
  list: T[],
  group: SurfaceGroup,
  id: string
): T[] {
  return list.filter((x) => !isHidden(x.detail, group, id));
}
