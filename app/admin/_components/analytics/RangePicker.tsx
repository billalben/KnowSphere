import Link from "next/link";

import { ANALYTICS_RANGES, type AnalyticsRange } from "@/lib/analytics-range";
import { cn } from "@/lib/utils";

export function RangePicker({ range }: { range: AnalyticsRange }) {
  return (
    <nav
      aria-label="Period"
      className="flex rounded-lg border bg-card p-0.5 text-sm"
    >
      {ANALYTICS_RANGES.map((option) => (
        <Link
          key={option}
          href={`/admin?range=${option}`}
          scroll={false}
          aria-current={option === range ? "true" : undefined}
          className={cn(
            "rounded-md px-3 py-1.5 font-medium text-muted-foreground transition-colors hover:text-foreground",
            option === range && "bg-primary/10 text-primary hover:text-primary",
          )}
        >
          {option} days
        </Link>
      ))}
    </nav>
  );
}
