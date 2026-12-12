export const PRINTS_PER_PAGE = 9;

/**
 * Reads the page number from the URL. Invalid values give the first page, and
 * numbers past the end give the last one, so old links keep working.
 */
export function parsePage(
  value: string | string[] | undefined,
  totalPages: number,
): number {
  if (typeof value !== "string" || !/^\d+$/.test(value)) return 1;

  return Math.max(1, Math.min(Number(value), totalPages));
}
