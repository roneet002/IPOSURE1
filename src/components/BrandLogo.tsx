/**
 * MoneyNaama brand logo — the user-supplied bell-and-candlesticks mark
 * (public/logo.png, transparent PNG) beside the black+red "MoneyNaama."
 * wordmark. The PNG carries its own alpha channel, so it sits cleanly on
 * the white header and doubles as the favicon (src/app/icon.png).
 * Backups: BrandLogoBadge.tsx (v4 SVG lockup), BrandLogoMonogram.tsx (v2).
 */
export default function BrandLogo() {
  return (
    <span className="flex items-center gap-2.5">
      <img src="/logo.png" alt="" className="h-9 w-auto sm:h-11" />
      <span className="text-[21px] font-extrabold leading-none tracking-tight sm:text-[24px]">
        <span className="text-ink">Money</span>
        <span className="text-brand">Naama.</span>
      </span>
    </span>
  );
}
