import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function Pagination({
  page,
  totalPages,
  buildHref,
}: {
  page: number;
  totalPages: number;
  buildHref: (page: number) => string;
}) {
  if (totalPages <= 1) return null;

  const pages: Array<number | "ellipsis"> = [];
  const add = (value: number | "ellipsis") => pages.push(value);
  const windowStart = Math.max(2, page - 1);
  const windowEnd = Math.min(totalPages - 1, page + 1);

  add(1);
  if (windowStart > 2) add("ellipsis");
  for (let i = windowStart; i <= windowEnd; i++) add(i);
  if (windowEnd < totalPages - 1) add("ellipsis");
  if (totalPages > 1) add(totalPages);

  return (
    <nav className="mt-10 flex items-center justify-center gap-1.5" aria-label="Pagination">
      <Link
        href={buildHref(Math.max(1, page - 1))}
        aria-disabled={page === 1}
        className={cn(
          "grid size-10 place-items-center rounded-xl border border-line bg-white text-slate-600 transition hover:border-brand/30 hover:text-brand",
          page === 1 && "pointer-events-none opacity-40",
        )}
        aria-label="Previous page"
      >
        <ChevronLeft className="size-4" />
      </Link>

      {pages.map((value, index) =>
        value === "ellipsis" ? (
          <span key={`e-${index}`} className="px-2 text-slate-400">
            …
          </span>
        ) : (
          <Link
            key={value}
            href={buildHref(value)}
            aria-current={value === page ? "page" : undefined}
            className={cn(
              "grid size-10 place-items-center rounded-xl border text-sm font-semibold transition",
              value === page
                ? "border-brand bg-brand text-white"
                : "border-line bg-white text-slate-600 hover:border-brand/30 hover:text-brand",
            )}
          >
            {value}
          </Link>
        ),
      )}

      <Link
        href={buildHref(Math.min(totalPages, page + 1))}
        aria-disabled={page === totalPages}
        className={cn(
          "grid size-10 place-items-center rounded-xl border border-line bg-white text-slate-600 transition hover:border-brand/30 hover:text-brand",
          page === totalPages && "pointer-events-none opacity-40",
        )}
        aria-label="Next page"
      >
        <ChevronRight className="size-4" />
      </Link>
    </nav>
  );
}
