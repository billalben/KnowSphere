import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

interface CourseProgressProps {
  completed: number;
  total: number;
  className?: string;
}

/** Progress bar with "3 of 8 lessons" and the percentage under it. */
export function CourseProgress({
  completed,
  total,
  className,
}: CourseProgressProps) {
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

  return (
    <div className={cn("space-y-2", className)}>
      <Progress value={percent} aria-label="Course progress" />
      <p className="flex justify-between text-xs text-muted-foreground tabular-nums">
        <span>
          {completed} of {total} {total === 1 ? "lesson" : "lessons"}
        </span>
        <span>{percent}%</span>
      </p>
    </div>
  );
}
