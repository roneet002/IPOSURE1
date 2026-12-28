/**
 * MoneyNaama brand logo — a red badge carrying an IPO "listing bell":
 * the white bell silhouette is the moment every mainboard IPO lists
 * (exchange bell ceremony), its clapper is a yellow up-arrow (listing
 * gain), and hidden inside the bell body is a red "MN" monogram — the
 * M drawn as a line-chart zigzag — visible when you look closely or
 * once someone points it out. Beside the badge sits the black+red
 * "MoneyNaama." wordmark. Inline SVG stays razor-sharp at any size and
 * inherits the page's Poppins webfont for the wordmark.
 * Backup of the previous monogram-only version: BrandLogoMonogram.tsx.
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
      {/* Emblem: IPO listing bell with hidden MN monogram + up-arrow clapper */}
      <rect x="0" y="2" width="44" height="44" rx="12" fill="#dc2626" />
      <g transform="translate(0,2)">
        {/* bell handle */}
        <path
          d="M18.5,8 A3.5,3.5 0 0 1 25.5,8"
          fill="none"
          stroke="#ffffff"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        {/* bell body (dome + flared rim) */}
        <path
          d="M10,25 C10,13 15,8.5 22,8.5 C29,8.5 34,13 34,25 L36.5,28.5 L36.5,30.5 L7.5,30.5 L7.5,28.5 Z"
          fill="#ffffff"
        />
        {/* hidden MN monogram knocked out of the bell (badge red shows through);
            the M is a peak-valley-peak chart line */}
        <g
          fill="none"
          stroke="#dc2626"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="13,25.5 16,15 19,21.5 22,15 25,25.5" />
          <polyline points="27,25.5 27,15 31.5,25.5 31.5,15" />
        </g>
        {/* clapper = yellow up-arrow (listing gain) */}
        <g fill="none" stroke="#facc15" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <line x1="22" y1="36.5" x2="22" y2="33" />
          <polyline points="18.8,35 22,31.8 25.2,35" />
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
