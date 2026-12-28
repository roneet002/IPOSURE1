/**
 * MoneyNaama brand logo — a red badge carrying an "MN" monogram that doubles
 * as market imagery: the M is drawn as a line-chart zigzag (peak-valley-peak)
 * and the N's right stroke is a yellow up-arrow (growth / listing gain), so
 * the mark reads as both the initials and a finance/IPO app. Beside it sits
 * the black+red "MoneyNaama." wordmark. Inline SVG stays razor-sharp at any
 * size and inherits the page's Poppins webfont for the wordmark.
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
      {/* Emblem: "MN" monogram as market imagery — M = line-chart zigzag,
          N = white left stroke + yellow up-arrow right stroke */}
      <rect x="0" y="2" width="44" height="44" rx="12" fill="#dc2626" />
      <g
        transform="translate(0,2)"
        fill="none"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* M drawn as a chart line: peak, valley, peak */}
        <polyline points="6,32 10,12 14,26 18,12 22,32" stroke="#ffffff" />
        {/* N: left vertical + diagonal */}
        <polyline points="27,32 27,12 36,32" stroke="#ffffff" />
        {/* N's right stroke as a yellow up-arrow (growth / listing gain) */}
        <line x1="36" y1="32" x2="36" y2="11" stroke="#facc15" />
        <polyline points="32.5,15 36,11 39.5,15" stroke="#facc15" />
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
