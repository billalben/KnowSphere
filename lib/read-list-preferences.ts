import "server-only";

import { cookies } from "next/headers";

import {
  PAGE_SIZE_COOKIE,
  parseListView,
  parsePageSize,
  VIEW_COOKIES,
  type ListArea,
} from "./list-preferences";

export async function readListPreferences(area: ListArea) {
  const store = await cookies();
  return {
    pageSize: parsePageSize(store.get(PAGE_SIZE_COOKIE)?.value),
    view: parseListView(store.get(VIEW_COOKIES[area])?.value, area),
  };
}
