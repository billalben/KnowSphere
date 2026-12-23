"use client";

import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { formatRelativeTime } from "@/lib/format/relative-time";

/** "3 hours ago", with the exact time on hover in the reader's time zone. */
export function ActivityTime({ date }: { date: Date }) {
  return (
    <TooltipProvider delay={200}>
      <Tooltip>
        <TooltipTrigger
          render={
            <time suppressHydrationWarning dateTime={date.toISOString()} />
          }
        >
          {formatRelativeTime(date)}
        </TooltipTrigger>
        <TooltipContent>{date.toLocaleString()}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
