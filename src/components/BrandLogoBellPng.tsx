/**
 * BACKUP logo (user-supplied bell PNG/WebP version), kept per user request —
 * NOT rendered anywhere. The live logo lives in BrandLogo.tsx (theme-matched
 * SVG bell). Asset still shipped at public/logo.webp if ever needed again.
 */
export default function BrandLogoBellPng() {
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
