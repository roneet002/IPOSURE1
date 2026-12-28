/**
 * MoneyNaama brand logo — the user-supplied bell-and-candlesticks mark
 * (public/logo.webp, transparent WebP converted losslessly-tuned from the
 * original PNG at q92, ~5x smaller) beside the black+red "MoneyNaama."
 * wordmark. The same WebP doubles as the favicon (src/app/icon.webp).
 * Backups: BrandLogoBadge.tsx (v4 SVG lockup), BrandLogoMonogram.tsx (v2).
 */
export default function BrandLogo() {
  return (
    <span className="flex items-center gap-2.5">
      <img src="/logo.webp" alt="" className="h-9 w-auto sm:h-11" />
      <span className="text-[21px] font-extrabold leading-none tracking-tight sm:text-[24px]">
        <span className="text-ink">Money</span>
        <span className="text-brand">Naama.</span>
      </span>
    </span>
  );
}
