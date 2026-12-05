import { Link } from "@/i18n/navigation";

export default function PageHero({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <section className="bg-white border-b border-line">
      <div className="container-site py-8 sm:py-10">
        <nav className="text-[11px] font-bold text-muted mb-3" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-brand">IPO SURE</Link>
          <span className="mx-1.5">/</span>
          <span className="text-ink">{title}</span>
        </nav>
        {eyebrow && <p className="eyebrow text-brand">{eyebrow}</p>}
        <h1 className="font-black tracking-tight text-[clamp(1.8rem,4vw,2.8rem)] text-[#111] mt-1">
          {title}
        </h1>
        {subtitle && <p className="text-sm sm:text-base text-muted mt-2 max-w-2xl">{subtitle}</p>}
      </div>
    </section>
  );
}
