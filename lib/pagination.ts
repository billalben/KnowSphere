export type PaginationInput = {
  page?: number;
  pageSize?: number;
};

/** Asking for this page gives the last one, however many there are. */
export const LAST_PAGE = 1_000_000;

export type Pagination = {
  page: number;
  pageSize: number;
  skip: number;
  take: number;
};

interface NormalizeOptions {
  defaultPageSize?: number;
  maxPageSize?: number;
}

/**
 * Clamps client-supplied pagination to safe bounds so a negative page can't
 * produce a negative `skip` and an unbounded `pageSize` can't fetch a huge page.
 */
export function normalizePagination(
  { page, pageSize }: PaginationInput,
  { defaultPageSize = 10, maxPageSize = 50 }: NormalizeOptions = {},
): Pagination {
  const safePage =
    typeof page === "number" && Number.isFinite(page) && page >= 1
      ? Math.floor(page)
      : 1;

  const safePageSize =
    typeof pageSize === "number" && Number.isFinite(pageSize)
      ? Math.min(Math.max(Math.floor(pageSize), 1), maxPageSize)
      : defaultPageSize;

  return {
    page: safePage,
    pageSize: safePageSize,
    skip: (safePage - 1) * safePageSize,
    take: safePageSize,
  };
}

export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

/**
 * Loads one page of a list. A page past the end gives the last one, which
 * happens after deleting the only row on it.
 */
export async function findPage<T>(
  input: PaginationInput,
  count: () => PromiseLike<number>,
  find: (range: { skip: number; take: number }) => PromiseLike<T[]>,
): Promise<Page<T>> {
  const { page, pageSize, skip, take } = normalizePagination(input);
  const [total, items] = await Promise.all([count(), find({ skip, take })]);

  const lastPage = Math.max(1, Math.ceil(total / pageSize));
  if (page <= lastPage) return { items, total, page, pageSize };

  return {
    items: await find({ skip: (lastPage - 1) * pageSize, take }),
    total,
    page: lastPage,
    pageSize,
  };
}

/** One page of a list that is already loaded in full. */
export function slicePage<T>(all: T[], input: PaginationInput): Page<T> {
  const { page, pageSize } = normalizePagination(input);
  const lastPage = Math.max(1, Math.ceil(all.length / pageSize));
  const safePage = Math.min(page, lastPage);
  const start = (safePage - 1) * pageSize;

  return {
    items: all.slice(start, start + pageSize),
    total: all.length,
    page: safePage,
    pageSize,
  };
}
