/**
 * MoneyNaama brand logo — theme-matched SVG redraw of the bell mark: a
 * brand-red listing bell with a yellow (cta) lip, handle and three chunky
 * yellow candlesticks fused into the lip (one connected gold mass so the
 * mark stays crisp at favicon size), plus a yellow growth arrow sweeping
 * behind the bell from bottom-left to top-right. Beside it sits the
 * black+red "MoneyNaama." wordmark. All colours are site theme tokens
 * (#dc2626 / #facc15), so the mark belongs to the UI palette.
 * Backups: BrandLogoBellPng.tsx (user's PNG/WebP bell),
 * BrandLogoBadge.tsx (v4), BrandLogoMonogram.tsx (v2).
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
      {/* Emblem: theme-coloured listing bell + chunky candles + growth arrow */}
      <g transform="translate(0,2)">
        {/* growth arrow sweeping behind the bell */}
        <line x1="5" y1="35" x2="35.8" y2="8.5" stroke="#facc15" strokeWidth="3.5" strokeLinecap="round" />
        <polygon points="40,5 38,11.1 33.6,5.9" fill="#facc15" />
        {/* bell handle */}
        <circle cx="22" cy="6.5" r="2.4" fill="#facc15" />
        {/* bell body */}
        <path
          d="M10,25 C10,13 15,8.5 22,8.5 C29,8.5 34,13 34,25 L36.5,28.5 L36.5,30.5 L7.5,30.5 L7.5,28.5 Z"
          fill="#dc2626"
        />
        {/* gold lip */}
        <rect x="7.5" y="28.5" width="29" height="2" fill="#facc15" />
        {/* three chunky gold candlesticks, fused into the lip so the whole
            gold mass stays one connected shape and reads cleanly when tiny */}
        <g stroke="#facc15" strokeWidth="2.2" strokeLinecap="round">
          <line x1="16.75" y1="19" x2="16.75" y2="21.5" />
          <line x1="22.25" y1="15" x2="22.25" y2="17.5" />
          <line x1="27.75" y1="12" x2="27.75" y2="14.5" />
        </g>
        <g fill="#facc15">
          <rect x="14.5" y="21.5" width="4.5" height="7" rx="1" />
          <rect x="20" y="17.5" width="4.5" height="11" rx="1" />
          <rect x="25.5" y="14.5" width="4.5" height="14" rx="1" />
        </g>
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
