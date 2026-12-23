import { GraduationCapIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { formatEnumLabel } from "@/lib/format/enum-label";
import type { CourseLevel } from "@/lib/generated/prisma/enums";
import { cn } from "@/lib/utils";

export const levelStyles: Record<CourseLevel, string> = {
  BEGINNER: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  INTERMEDIATE: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  ADVANCED: "bg-rose-500/15 text-rose-700 dark:text-rose-300",
};

interface LevelBadgeProps {
  level: CourseLevel;
  /** Adds a solid backing so the badge stays readable on top of a cover. */
  onImage?: boolean;
  className?: string;
}

export function LevelBadge({
  level,
  onImage = false,
  className,
}: LevelBadgeProps) {
  const badge = (
    <Badge className={cn(levelStyles[level], !onImage && className)}>
      <GraduationCapIcon className="size-3" />
      {formatEnumLabel(level)}
    </Badge>
  );
  if (!onImage) return badge;

  return (
    <div
      className={cn(
        "flex rounded-full bg-background/90 backdrop-blur-sm",
        className,
      )}
    >
      {badge}
    </div>
  );
}
