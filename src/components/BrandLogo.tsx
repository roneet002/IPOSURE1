/**
 * MoneyNaama brand logo — a red badge emblem showing a rising candlestick
 * chart (white/yellow candles) with an up-arrow above it, so the mark reads
 * instantly as "stock market / IPO", beside the black+red "MoneyNaama."
 * wordmark. Rendered as inline SVG so it stays razor-sharp at any size and
 * inherits the page's Poppins webfont for the wordmark (no rasterised text).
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
      {/* Emblem: rising candlestick chart + up-arrow = IPO / stock market */}
      <rect x="0" y="2" width="44" height="44" rx="12" fill="#dc2626" />
      <g transform="translate(0,2)">
        {/* candle wicks */}
        <g strokeWidth="2" strokeLinecap="round">
          <line x1="12" y1="26" x2="12" y2="38" stroke="#ffffff" />
          <line x1="22" y1="19" x2="22" y2="32" stroke="#facc15" />
          <line x1="32" y1="12" x2="32" y2="26" stroke="#ffffff" />
        </g>
        {/* candle bodies (rising left to right) */}
        <rect x="9" y="29" width="6" height="6" rx="1.2" fill="#ffffff" />
        <rect x="19" y="22" width="6" height="7" rx="1.2" fill="#facc15" />
        <rect x="29" y="15" width="6" height="8" rx="1.2" fill="#ffffff" />
        {/* up-arrow over the candles (white line, yellow head) */}
        <g fill="none" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="8 19 15 13 21 16 33 6" stroke="#ffffff" />
          <polyline points="26 6 33 6 33 13" stroke="#facc15" />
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
