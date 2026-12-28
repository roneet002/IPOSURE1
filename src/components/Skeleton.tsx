/**
 * Skeleton loaders (pure CSS shimmer, no dependency).
 * Used while client-side fetches are in flight so layout space is reserved
 * (no CLS) and users get immediate feedback.
 */

export function SkeletonLine({ className = "" }: { className?: string }) {
  return <span className={`skeleton block ${className}`} aria-hidden />;
}

/** Placeholder shaped like an IPO table (header + n rows). */
export function SkeletonTable({ rows = 4 }: { rows?: number }) {
  return (
    <div className="overflow-hidden rounded-[10px] border border-line bg-white" aria-busy="true" aria-label="Loading">
      <div className="grid grid-cols-4 gap-3 border-b border-line bg-soft px-4 py-3">
        {[0, 1, 2, 3].map((i) => (
          <SkeletonLine key={i} className="h-3 w-3/4" />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="grid grid-cols-4 gap-3 border-b border-line px-4 py-3.5 last:border-b-0">
          <SkeletonLine className="h-3.5 w-full" />
          <SkeletonLine className="h-3.5 w-2/3" />
          <SkeletonLine className="h-3.5 w-1/2" />
          <SkeletonLine className="h-3.5 w-3/4" />
        </div>
      ))}
    </div>
  );
}

/** Placeholder for a single content card / result panel. */
export function SkeletonCard({ lines = 3 }: { lines?: number }) {
  return (
    <div className="rounded-[10px] border border-line bg-white p-4" aria-busy="true" aria-label="Loading">
      {Array.from({ length: lines }).map((_, i) => (
        <SkeletonLine key={i} className={`mb-2.5 h-3.5 ${i === 0 ? "w-1/2" : "w-full"}`} />
      ))}
    </div>
  );
}
