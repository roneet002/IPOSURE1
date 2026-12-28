/**
 * MoneyNaama brand logo — a maroon-red badge with a gold rim carrying a
 * white "MN" monogram; a gold growth arrow pierces the monogram diagonally
 * (bottom-left to top-right, with a mid dip like a real chart) and four
 * rising gold candlesticks sit at the base — the classic IPO/stock-market
 * lockup language. Beside the badge sits the black+red "MoneyNaama."
 * wordmark. Inline SVG stays razor-sharp at any size and inherits the
 * page's Poppins webfont for the wordmark.
 * Backups: BrandLogoMonogram.tsx (v2 monogram); v3 bell lives in git history.
 */
export default function BrandLogo({ className = "h-10 w-auto" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 288 48"
      className={className}
      role="img"
      aria-label="MoneyNaama"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Emblem: maroon badge + gold rim, white MN, gold growth arrow, candles */}
      <g transform="translate(0,2)">
        <rect
          x="0.9"
          y="0.9"
          width="42.2"
          height="42.2"
          rx="11.5"
          fill="#b91c1c"
          stroke="#f6b51e"
          strokeWidth="1.8"
        />
        {/* white MN monogram */}
        <g fill="#ffffff">
          <polygon points="6,28 6,10 9.4,10 13,17.5 16.6,10 20,10 20,28 16.6,28 16.6,16.5 13,23 9.4,16.5 9.4,28" />
          <polygon points="24,28 24,10 27.6,10 34.2,21.5 34.2,10 37.8,10 37.8,28 34.2,28 27.6,16.5 27.6,28" />
        </g>
        {/* rising gold candlesticks at the base */}
        <g stroke="#fbbf24" strokeWidth="1">
          <line x1="13" y1="30.5" x2="13" y2="36.5" />
          <line x1="17.5" y1="28.5" x2="17.5" y2="36.5" />
          <line x1="22" y1="25.5" x2="22" y2="36.5" />
          <line x1="26.5" y1="21.5" x2="26.5" y2="36.5" />
        </g>
        <g fill="#fbbf24">
          <rect x="11.5" y="32.5" width="3" height="4" rx="0.6" />
          <rect x="16" y="30.5" width="3" height="6" rx="0.6" />
          <rect x="20.5" y="27.5" width="3" height="9" rx="0.6" />
          <rect x="25" y="23.5" width="3" height="13" rx="0.6" />
        </g>
        {/* gold growth arrow piercing the monogram */}
        <polyline
          points="8,33 17,24 21,27 34.3,9"
          fill="none"
          stroke="#f6b51e"
          strokeWidth="3.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <polygon points="37.5,4.5 37.05,10.97 31.55,7.03" fill="#f6b51e" />
      </g>
      {/* Wordmark */}
      <text
        x="54"
        y="33"
        textLength="226"
        lengthAdjust="spacingAndGlyphs"
        fontFamily="Poppins, ui-sans-serif, system-ui, sans-serif"
        fontSize="27"
        fontWeight="800"
        letterSpacing="-0.5"
      >
        <tspan fill="#1a1a1a">Money</tspan>
        <tspan fill="#dc2626">Naama.</tspan>
      </text>
    </svg>
  );
}
