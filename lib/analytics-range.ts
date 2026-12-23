export const ANALYTICS_RANGES = [7, 30, 90] as const;
export type AnalyticsRange = (typeof ANALYTICS_RANGES)[number];

const DEFAULT_RANGE: AnalyticsRange = 30;

export function parseAnalyticsRange(value: string): AnalyticsRange {
  return (
    ANALYTICS_RANGES.find((range) => String(range) === value) ?? DEFAULT_RANGE
  );
}
