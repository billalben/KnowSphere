/**
 * How lists look: rows per page, and table or cards. Kept in cookies, so the
 * server renders the right view at once, and visitors and the shared demo
 * accounts can choose too.
 */
export const PAGE_SIZES = [10, 20, 30, 50] as const;
export const DEFAULT_PAGE_SIZE = 10;

export type ListView = "table" | "cards";
/** The catalog counts as "learner". */
export type ListArea = "admin" | "learner";

export const PAGE_SIZE_COOKIE = "ks_page_size";
export const VIEW_COOKIES: Record<ListArea, string> = {
  admin: "ks_admin_view",
  learner: "ks_learner_view",
};
const DEFAULT_VIEWS: Record<ListArea, ListView> = {
  admin: "table",
  learner: "cards",
};

const ONE_YEAR_IN_SECONDS = 60 * 60 * 24 * 365;

export function parsePageSize(value: string | undefined): number {
  return PAGE_SIZES.find((size) => String(size) === value) ?? DEFAULT_PAGE_SIZE;
}

export function parseListView(
  value: string | undefined,
  area: ListArea,
): ListView {
  return value === "table" || value === "cards" ? value : DEFAULT_VIEWS[area];
}

/** Browser only. Refresh the route afterwards to see the change. */
export function saveListPreference(cookie: string, value: string | number) {
  document.cookie = `${cookie}=${value}; path=/; max-age=${ONE_YEAR_IN_SECONDS}; samesite=lax`;
}
