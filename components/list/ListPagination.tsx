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
}: ListPaginationProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  if (total === 0) return null;

  const last = Math.max(1, Math.ceil(total / pageSize));
  const start = (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, total);

  function hrefFor(target: number) {
    const query = new URLSearchParams(searchParams);
    if (target > 1) query.set(param, String(target));
    else query.delete(param);
    const text = query.toString();
    return text ? `${pathname}?${text}` : pathname;
  }

  function renderStep(target: number, label: string) {
    const icon =
      label === "Previous page" ? <ChevronLeftIcon /> : <ChevronRightIcon />;
    return target < 1 || target > last ? (
      <Button variant="outline" size="icon-sm" disabled aria-label={label}>
        {icon}
      </Button>
    ) : (
      <Button
        variant="outline"
        size="icon-sm"
        nativeButton={false}
        aria-label={label}
        render={<Link href={hrefFor(target)} />}
      >
        {icon}
      </Button>
    );
  }

  return (
    <div
      aria-busy={isPending}
      className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 text-sm text-muted-foreground"
    >
      <p role="status" className="tabular-nums">
        {last === 1
          ? `${total} ${noun[total === 1 ? 0 : 1]}`
          : `${start}–${end} of ${total} ${noun[1]}`}
      </p>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <div className="flex items-center gap-2">
          <span aria-hidden>Rows per page</span>
          <PageSizeSelect
            value={pageSize}
            onSaved={() =>
              startTransition(() => {
                router.replace(hrefFor(1), { scroll: false });
                router.refresh();
              })
            }
          />
        </div>

        {last > 1 ? (
          <nav aria-label="Pages" className="flex items-center gap-1">
            {renderStep(page - 1, "Previous page")}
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
                  nativeButton={false}
                  aria-label={`Page ${n}`}
                  aria-current={n === page ? "page" : undefined}
                  className="hidden tabular-nums sm:inline-flex"
                  render={<Link href={hrefFor(n)} />}
                >
                  {n}
                </Button>
              ),
            )}
            {renderStep(page + 1, "Next page")}
          </nav>
        ) : null}
      </div>
    </div>
  );
}
