"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

import { PageSizeSelect } from "./PageSizeSelect";

interface ListPaginationProps {
  page: number;
  pageSize: number;
  total: number;
  /** What is being counted, for example ["user", "users"]. */
  noun: [singular: string, plural: string];
  /** URL parameter holding the page, when a page has more than one list. */
  param?: string;
  /** Id of the list's section, when the list isn't at the top of its page. */
  anchor?: string;
  /** For lists that load inside the page. Replaces the links. */
  onPageChange?: (page: number) => void;
  /** Needed with `onPageChange`, unless the picker is hidden. */
  onPageSizeChange?: (pageSize: number) => void;
  /** Only the page buttons, and nothing at all for a single page. */
  isCompact?: boolean;
}

/** First, last and the pages around the current one. Null marks a gap. */
function getPageNumbers(page: number, last: number): (number | null)[] {
  const shown = [1, page - 1, page, page + 1, last].filter(
    (n, index, all) => n >= 1 && n <= last && all.indexOf(n) === index,
  );
  return shown.flatMap((n, index) => {
    const gap = n - (shown[index - 1] ?? 0);
    if (gap === 2) return [n - 1, n];
    return gap > 2 ? [null, n] : [n];
  });
}

export function ListPagination({
  page,
  pageSize,
  total,
  noun,
  param = "page",
  anchor,
  onPageChange,
  onPageSizeChange,
  isCompact = false,
}: ListPaginationProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const last = Math.max(1, Math.ceil(total / pageSize));
  if (total === 0 || (isCompact && last === 1)) return null;

  const start = (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, total);

  function hrefFor(target: number) {
    const query = new URLSearchParams(searchParams);
    if (target > 1) query.set(param, String(target));
    else query.delete(param);
    const text = query.toString();
    return `${pathname}${text ? `?${text}` : ""}${anchor ? `#${anchor}` : ""}`;
  }

  /** Makes a button go to a page, by link or by callback. */
  function goTo(target: number) {
    return onPageChange
      ? { onClick: () => onPageChange(target) }
      : { nativeButton: false, render: <Link href={hrefFor(target)} /> };
  }

  function changePageSize(next: number) {
    if (onPageSizeChange) return onPageSizeChange(next);
    startTransition(() => {
      router.replace(hrefFor(1), { scroll: false });
      router.refresh();
    });
  }

  return (
    <div
      aria-busy={isPending}
      className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 text-sm text-muted-foreground"
    >
      <p role="status" className="tabular-nums">
        {last === 1
          ? `${total} ${noun[total === 1 ? 0 : 1]}`
          : `${start === end ? end : `${start}–${end}`} of ${total} ${noun[1]}`}
      </p>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        {isCompact ? null : (
          <div className="flex items-center gap-2">
            <span aria-hidden>Rows per page</span>
            <PageSizeSelect value={pageSize} onSaved={changePageSize} />
          </div>
        )}

        {last > 1 ? (
          <nav aria-label="Pages" className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon-sm"
              aria-label="Previous page"
              {...(page > 1 ? goTo(page - 1) : { disabled: true })}
            >
              <ChevronLeftIcon />
            </Button>
            <span className="px-2 tabular-nums sm:hidden">
              {page} of {last}
            </span>
            {getPageNumbers(page, last).map((n, index) =>
              n === null ? (
                <span
                  key={`gap-${index}`}
                  aria-hidden
                  className="hidden w-8 text-center sm:block"
                >
                  …
                </span>
              ) : (
                <Button
                  key={n}
                  variant={n === page ? "default" : "ghost"}
                  size="icon-sm"
                  aria-label={`Page ${n}`}
                  aria-current={n === page ? "page" : undefined}
                  className="hidden tabular-nums sm:inline-flex"
                  {...goTo(n)}
                >
                  {n}
                </Button>
              ),
            )}
            <Button
              variant="outline"
              size="icon-sm"
              aria-label="Next page"
              {...(page < last ? goTo(page + 1) : { disabled: true })}
            >
              <ChevronRightIcon />
            </Button>
          </nav>
        ) : null}
      </div>
    </div>
  );
}
