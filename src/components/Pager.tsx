import { Link } from "@/i18n/navigation";

/**
 * Server-rendered pagination controls (prev / page x of y / next).
 * Links carry ?page= so paging is crawlable and needs no client JS.
 */
export default function Pager({
  page,
  pages,
  basePath,
}: {
  page: number;
  pages: number;
  basePath: string;
}) {
  if (pages <= 1) return null;
  const href = (p: number) => (p <= 1 ? basePath : `${basePath}?page=${p}`);
  return (
    <nav className="mt-6 flex items-center justify-center gap-2" aria-label="Pagination">
      {page > 1 ? (
        <Link href={href(page - 1)} className="btn-white !px-4 !py-2 !text-[12px]">
          ← Prev
        </Link>
      ) : (
        <span className="btn-white !px-4 !py-2 !text-[12px] opacity-40 pointer-events-none">← Prev</span>
      )}
      <span className="px-3 text-[12px] font-extrabold text-muted">
        Page {page} of {pages}
      </span>
      {page < pages ? (
        <Link href={href(page + 1)} className="btn-white !px-4 !py-2 !text-[12px]">
          Next →
        </Link>
      ) : (
        <span className="btn-white !px-4 !py-2 !text-[12px] opacity-40 pointer-events-none">Next →</span>
      )}
    </nav>
  );
}
