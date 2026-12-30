"use client";

import { useEffect, useRef } from "react";

/**
 * Round 11 (mobile): "side me swipe karein" hint.
 *
 * Table/chart wale block ke niche rakhte hain. Hint sirf tabhi dikhta he jab
 * `previousElementSibling` (`.overflow-x-auto` wrapper) sach me horizontally
 * scroll ho sakta he — warna phone par galat instruction nahi likha aayega.
 * Wrapper scroll ke end par pahunchte hi hint khud chala jata he.
 */
export default function TableSwipeHint({ label }: { label: string }) {
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const self = ref.current;
    /**
     * Do jagah kaam karta he: `.overflow-x-auto` wrapper ke turant baad (sibling)
     * ya wrapper ke andar (tab `closest` se parent milta he, aur CSS `sticky left-0`
     * ki wajah se hint scroll ke saath chipka rehta he).
     */
    const wrap = (self?.closest(".overflow-x-auto") as HTMLElement | null) ?? (self?.previousElementSibling as HTMLElement | null);
    if (!wrap || !self) return;
    const measure = () => {
      const scrollable = wrap.scrollWidth - wrap.clientWidth > 8;
      const atEnd = wrap.scrollLeft + wrap.clientWidth >= wrap.scrollWidth - 8;
      self.classList.toggle("hidden", !scrollable || atEnd);
    };
    measure();
    wrap.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
    ro?.observe(wrap);
    return () => {
      wrap.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
      ro?.disconnect();
    };
  }, []);

  return (
    <p ref={ref} className="scroll-hint hidden">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" className="h-3.5 w-3.5" aria-hidden>
        <path d="M4 12h16M8 8l-4 4 4 4M16 8l4 4-4 4" />
      </svg>
      {label}
    </p>
  );
}
