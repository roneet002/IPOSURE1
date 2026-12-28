/**
 * MoneyNaama brand logo — a red coin-badge emblem with a two-tone "trending up"
 * arrow (white line, yellow head) beside the black+red "MoneyNaama." wordmark.
 * Rendered as inline SVG so it stays razor-sharp at any size and inherits the
 * page's Poppins webfont for the wordmark (no rasterised text, no misspellings).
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
      {/* Coin-badge emblem */}
      <rect x="0" y="2" width="44" height="44" rx="12" fill="#dc2626" />
      <g
        transform="translate(7,9) scale(1.25)"
        fill="none"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polyline points="1 19 8.5 11.5 13.5 16.5 23 7" stroke="#ffffff" />
        <polyline points="15 7 23 7 23 15" stroke="#facc15" />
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
