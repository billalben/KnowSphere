import {
  ArrowDownRightIcon,
  ArrowUpRightIcon,
  MinusIcon,
  type LucideIcon,
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: string;
  total: string;
  current: number;
  previous: number;
  range: number;
  format: (value: number) => string;
}

/** Growth from almost nothing gives percentages that say nothing. */
const MAX_PERCENT = 999;

function Change({
  current,
  previous,
  range,
  format,
}: Pick<StatCardProps, "current" | "previous" | "range" | "format">) {
  if (previous === 0) {
    return (
      <p className="text-xs text-muted-foreground">
        {current === 0 ? "No change" : `None in the ${range} days before`}
      </p>
    );
  }

  const percent = Math.round(((current - previous) / previous) * 100);
  if (percent > MAX_PERCENT) {
    return (
      <p className="text-xs text-muted-foreground tabular-nums">
        Up from {format(previous)} in the {range} days before
      </p>
    );
  }
  const Icon =
    percent > 0 ? ArrowUpRightIcon : percent < 0 ? ArrowDownRightIcon : MinusIcon;

  return (
    <p className="flex flex-wrap items-center gap-x-1 text-xs text-muted-foreground">
      <span
        className={cn(
          "inline-flex items-center gap-0.5 font-medium tabular-nums",
          percent > 0 && "text-success",
          percent < 0 && "text-destructive",
        )}
      >
        <Icon className="size-3.5" aria-hidden />
        {percent > 0 ? "+" : ""}
        {percent}%
      </span>
      vs {range} days before
    </p>
  );
}

export function StatCard({
  icon: Icon,
  label,
  value,
  total,
  ...change
}: StatCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {label}
        </CardTitle>
        <Icon className="size-4 text-muted-foreground" aria-hidden />
      </CardHeader>
      <CardContent className="space-y-1.5">
        <p className="text-2xl font-bold tracking-tight tabular-nums">
          {value}
        </p>
        <Change {...change} />
        <p className="text-xs text-muted-foreground tabular-nums">{total}</p>
      </CardContent>
    </Card>
  );
}
