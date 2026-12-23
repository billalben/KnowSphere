import Link from "next/link";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { SearchParams } from "@/lib/list-params";

interface ListPaginationProps {
  basePath: string;
  searchParams: SearchParams;
  page: number;
  pageSize: number;
  total: number;
  /** What is being counted, for example ["user", "users"]. */
  noun: [singular: string, plural: string];
}

export function ListPagination({
  basePath,
  searchParams,
  page,
  pageSize,
  total,
  noun,
}: ListPaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  function hrefFor(target: number) {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(searchParams)) {
      if (typeof value === "string" && key !== "page") query.set(key, value);
    }
    if (target > 1) query.set("page", String(target));
    const text = query.toString();
    return text ? `${basePath}?${text}` : basePath;
  }

  function renderStep(target: number, label: string, isDisabled: boolean) {
    const content =
      label === "Previous" ? (
        <>
          <ChevronLeftIcon />
          {label}
        </>
      ) : (
        <>
          {label}
          <ChevronRightIcon />
        </>
      );
    if (isDisabled) {
      return (
        <Button variant="outline" size="sm" disabled>
          {content}
        </Button>
      );
    }
    return (
      <Button
        variant="outline"
        size="sm"
        nativeButton={false}
        render={<Link href={hrefFor(target)} />}
      >
        {content}
      </Button>
    );
  }

  return (
    <div className="flex min-h-8 flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
      <p role="status" className="tabular-nums">
        {total} {total === 1 ? noun[0] : noun[1]}
      </p>
      {totalPages > 1 ? (
        <nav aria-label="Pages" className="flex items-center gap-3">
          {renderStep(page - 1, "Previous", page <= 1)}
          <span className="tabular-nums">
            Page {page} of {totalPages}
          </span>
          {renderStep(page + 1, "Next", page >= totalPages)}
        </nav>
      ) : null}
    </div>
  );
}
