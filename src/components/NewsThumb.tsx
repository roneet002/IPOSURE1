import type { NewsItem } from "@/lib/types";

type ThumbItem = Pick<NewsItem, "category" | "image_url" | "title">;

/**
 * News thumbnail slot — har card me hamesha dikhta hai.
 * DB me `image_url` set ho (admin → News → image upload) to wahi image render
 * hoti hai; warna category-themed on-brand SVG art fallback (ipo / finance /
 * market), taaki thumbnail slot kabhi khali na lage.
 */
export default function NewsThumb({
  item,
  alt,
  className = "",
}: {
  item: ThumbItem;
  alt?: string;
  className?: string;
}) {
  const label = alt ?? item.title;
  return (
    <div className={`relative overflow-hidden bg-cream ${className}`}>
      {item.image_url ? (
        <img
          src={item.image_url}
          alt={label}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
        />
      ) : (
        <CategoryArt category={item.category} label={label} />
      )}
    </div>
  );
}

function CategoryArt({ category, label }: { category: NewsItem["category"]; label: string }) {
  return (
    <svg
      viewBox="0 0 400 225"
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full"
      role="img"
      aria-label={label}
    >
      {category === "ipo" && <IpoArt />}
      {category === "finance" && <FinanceArt />}
      {category === "market" && <MarketArt />}
    </svg>
  );
}

/** Navy band + bank columns + yellow up-arrow: IPO issue motif. */
function IpoArt() {
  return (
    <g>
      <defs>
        <linearGradient id="nt-ipo" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0f1b2d" />
          <stop offset="1" stopColor="#27436b" />
        </linearGradient>
      </defs>
      <rect width="400" height="225" fill="url(#nt-ipo)" />
      <circle cx="330" cy="52" r="26" fill="#dc2626" opacity="0.9" />
      <g fill="#fff6dd">
        <polygon points="120,86 200,52 280,86" />
        <rect x="132" y="96" width="18" height="70" rx="3" />
        <rect x="166" y="96" width="18" height="70" rx="3" />
        <rect x="200" y="96" width="18" height="70" rx="3" />
        <rect x="234" y="96" width="18" height="70" rx="3" />
        <rect x="120" y="174" width="160" height="14" rx="4" />
      </g>
      <polyline
        points="60,180 120,150 170,165 240,110 300,125 350,80"
        fill="none"
        stroke="#facc15"
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <polygon points="350,62 362,92 332,88" fill="#facc15" />
    </g>
  );
}

/** Warm cream band + rupee coin stack + green growth line: finance motif. */
function FinanceArt() {
  return (
    <g>
      <defs>
        <linearGradient id="nt-fin" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff6dd" />
          <stop offset="1" stopColor="#fdecd9" />
        </linearGradient>
      </defs>
      <rect width="400" height="225" fill="url(#nt-fin)" />
      <g>
        <ellipse cx="120" cy="170" rx="52" ry="16" fill="#eab308" />
        <ellipse cx="120" cy="156" rx="52" ry="16" fill="#facc15" />
        <ellipse cx="120" cy="142" rx="52" ry="16" fill="#eab308" />
        <ellipse cx="120" cy="128" rx="52" ry="16" fill="#facc15" />
        <text x="120" y="136" textAnchor="middle" fontSize="26" fontWeight="800" fill="#713f12">
          ₹
        </text>
      </g>
      <polyline
        points="190,170 240,140 275,152 330,95 365,105"
        fill="none"
        stroke="#15803d"
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <polygon points="368,84 378,114 348,110" fill="#15803d" />
      <circle cx="330" cy="52" r="20" fill="#dc2626" opacity="0.85" />
    </g>
  );
}

/** Blush band + red/green candlesticks: market movement motif. */
function MarketArt() {
  return (
    <g>
      <defs>
        <linearGradient id="nt-mkt" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fde3e3" />
          <stop offset="1" stopColor="#fecaca" />
        </linearGradient>
      </defs>
      <rect width="400" height="225" fill="url(#nt-mkt)" />
      <g strokeWidth="5" strokeLinecap="round">
        <line x1="80" y1="60" x2="80" y2="180" stroke="#15803d" />
        <rect x="66" y="90" width="28" height="60" rx="4" fill="#15803d" />
        <line x1="150" y1="45" x2="150" y2="165" stroke="#dc2626" />
        <rect x="136" y="70" width="28" height="70" rx="4" fill="#dc2626" />
        <line x1="220" y1="70" x2="220" y2="190" stroke="#15803d" />
        <rect x="206" y="100" width="28" height="60" rx="4" fill="#15803d" />
        <line x1="290" y1="40" x2="290" y2="150" stroke="#dc2626" />
        <rect x="276" y="60" width="28" height="66" rx="4" fill="#dc2626" />
        <line x1="350" y1="55" x2="350" y2="170" stroke="#15803d" />
        <rect x="336" y="80" width="28" height="64" rx="4" fill="#15803d" />
      </g>
      <polyline
        points="60,150 130,110 200,130 280,80 360,95"
        fill="none"
        stroke="#0f1b2d"
        strokeWidth="4"
        strokeDasharray="8 8"
        opacity="0.55"
      />
    </g>
  );
}
