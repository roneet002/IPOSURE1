"use client";

import { usePathname } from "next/navigation";

/**
 * Smooth page transitions: on every route change the content subtree is
 * re-keyed and plays a short fade+rise animation (CSS in globals.css).
 * Purely cosmetic, zero layout shift (animation only touches opacity/transform).
 */
export default function PageFade({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <div key={pathname} className="page-fade">
      {children}
    </div>
  );
}
