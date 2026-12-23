export type SearchParams = Record<string, string | string[] | undefined>;

/** First value of a URL parameter, trimmed. Missing becomes "". */
export function readParam(params: SearchParams, key: string): string {
  const value = params[key];
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
}

/** Page number from the URL; anything invalid means the first page. */
export function readPage(params: SearchParams, key = "page"): number {
  const page = Number(readParam(params, key));
  return Number.isInteger(page) && page > 0 && page < 100_000 ? page : 1;
}
