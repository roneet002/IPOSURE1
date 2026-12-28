import type { Ipo } from "@/lib/types";

const PALETTE = [
  "bg-[#0F1B2D]", "bg-[#D32F2F]", "bg-[#B45F06]", "bg-[#1B5E20]", "bg-[#4A148C]",
  "bg-[#00695C]", "bg-[#37474F]", "bg-[#8E24AA]", "bg-[#C62828]", "bg-[#283593]",
];

export default function IpoLogo({ ipo, size = 40 }: { ipo: Ipo; size?: number }) {
  if (ipo.logo_url) {
    return (
      <img
        src={ipo.logo_url}
        alt={`${ipo.name} logo`}
        width={size}
        height={size}
        loading="lazy"
        decoding="async"
        className="rounded-lg object-cover border border-line shrink-0"
      />
    );
  }
  const initial = ipo.name.trim().charAt(0).toUpperCase();
  const color = PALETTE[(ipo.id * 7) % PALETTE.length];
  return (
    <span
      className={`${color} text-white rounded-lg font-black flex items-center justify-center shrink-0`}
      style={{ width: size, height: size, fontSize: size * 0.45 }}
      aria-hidden
    >
      {initial}
    </span>
  );
}
