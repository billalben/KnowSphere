import Link from "next/link";
import { TrophyIcon } from "lucide-react";

import type { tAnalytics } from "@/app/data/admin/admin-get-analytics";
import { EmptyState } from "@/components/general/EmptyState";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatPrice } from "@/lib/format/price";

type TopCoursesProps = {
  courses: tAnalytics["topCourses"];
  range: number;
};

export function TopCourses({ courses, range }: TopCoursesProps) {
  const most = courses[0]?.enrollments ?? 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Top courses</CardTitle>
        <CardDescription>
          Most enrollments in the last {range} days
        </CardDescription>
      </CardHeader>
      <CardContent>
        {courses.length === 0 ? (
          <EmptyState
            icon={TrophyIcon}
            title="No enrollments in this period"
            description="Try a longer one."
          />
        ) : (
          <ol className="space-y-4">
            {courses.map((course) => (
              <li key={course.id} className="space-y-1.5">
                <div className="flex items-baseline justify-between gap-4 text-sm">
                  <Link
                    href={`/admin/courses/${course.id}/edit`}
                    className="truncate font-medium hover:underline"
                  >
                    {course.title}
                  </Link>
                  <span className="shrink-0 text-muted-foreground tabular-nums">
                    <span className="font-medium text-foreground">
                      {course.enrollments}
                    </span>{" "}
                    enrolled, {formatPrice(course.revenueCents)}
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-muted" aria-hidden>
                  <div
                    className="h-full rounded-full bg-chart-1"
                    style={{ width: `${(course.enrollments / most) * 100}%` }}
                  />
                </div>
              </li>
            ))}
          </ol>
        )}
      </CardContent>
    </Card>
  );
}
