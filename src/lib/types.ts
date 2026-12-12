// Shared domain types (map 1:1 to MariaDB rows)

export type IpoStatus = "upcoming" | "open" | "closed" | "listed";
export type IpoCategory = "mainboard" | "sme";

export interface Ipo {
  id: number;
  name: string;
  slug: string;
  logo_url: string | null;
  category: IpoCategory;
  industry: string | null;
  about: string | null;
  website: string | null;
  registrar: string | null;
  registrar_url: string | null;
  tag: string | null;
  price_min: number | null;
  price_max: number | null;
  lot_size: number | null;
  issue_size_cr: number | null;
  open_date: string | null;
  close_date: string | null;
  allotment_date: string | null;
  listing_date: string | null;
  status: IpoStatus;
  drhp_filed: number;
  watchlist: number;
  gmp: number | null;
  est_listing_gain_pct: number | null;
  trend: "up" | "down" | "stable" | null;
  sub_total: number | null;
  sub_qib: number | null;
  sub_nii: number | null;
  sub_rii: number | null;
  perf_issue_price: number | null;
  perf_listing_price: number | null;
  perf_listing_gain_pct: number | null;
  perf_current_price: number | null;
  perf_gain_from_issue_pct: number | null;
}

export interface NewsItem {
  id: number;
  category: "ipo" | "finance" | "market";
  title: string;
  slug: string;
  excerpt: string | null;
  content: string | null;
  image_url: string | null;
  published_at: string;
  status: number;
}

export interface Podcast {
  id: number;
  episode_no: number;
  title: string;
  description: string | null;
  duration_min: number;
  published_on: string;
  category: string | null;
  host: string | null;
  audio_url: string | null;
  spotify_url: string | null;
  youtube_url: string | null;
  featured: number;
  status: number;
}

export interface Faq {
  id: number;
  question: string;
  answer: string;
  sort_order: number;
  status: number;
}

export interface GlossaryTerm {
  id: number;
  term: string;
  slug: string;
  definition: string;
  sort_order: number;
  status: number;
}

export interface LearnArticle {
  id: number;
  type: "basics" | "gmp-guide";
  title: string;
  slug: string;
  content: string | null;
  sort_order: number;
  status: number;
}

export interface CalendarEvent {
  id: number;
  ipo_id: number;
  ipo_name: string;
  ipo_slug: string;
  event_date: string;
  event_type: "open" | "close" | "allotment" | "listing";
  /* extra ipo details — calendar day-detail panel ke liye */
  status?: IpoStatus;
  industry?: string | null;
  category?: IpoCategory;
  price_min?: number | null;
  price_max?: number | null;
  lot_size?: number | null;
  issue_size_cr?: number | null;
  open_date?: string | null;
  close_date?: string | null;
  allotment_date?: string | null;
  listing_date?: string | null;
  gmp?: number | null;
}

export interface TimelineStep {
  id: number;
  ipo_id: number;
  step_no: number;
  step_name: string;
  step_desc: string | null;
  step_status: "done" | "pending";
  done_date: string | null;
}

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: "superadmin" | "admin" | "editor";
  status: number;
  created_at: string;
}
