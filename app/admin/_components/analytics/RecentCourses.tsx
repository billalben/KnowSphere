import Link from "next/link";
import { GraduationCapIcon } from "lucide-react";

import type { tAnalytics } from "@/app/data/admin/admin-get-analytics";
import { CourseImage } from "@/components/general/CourseImage";
import { CourseStatusBadge } from "@/components/general/CourseStatusBadge";
import { EmptyState } from "@/components/general/EmptyState";
import { RelativeTime } from "@/components/general/RelativeTime";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface RecentCoursesProps {
  courses: tAnalytics["recentCourses"];
}

export function RecentCourses({ courses }: RecentCoursesProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Newest courses</CardTitle>
        <CardDescription>The last five you created</CardDescription>
        <CardAction>
          <Link
            href="/admin/courses"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            View all
          </Link>
        </CardAction>
      </CardHeader>
      <CardContent>
        {courses.length === 0 ? (
          <EmptyState
            icon={GraduationCapIcon}
            title="No courses yet"
            description="Create your first course to get started."
            action={
              <Link
                href="/admin/courses/new"
                className={buttonVariants({ size: "sm" })}
              >
                New course
              </Link>
            }
          />
        ) : (
          <ul className="space-y-3">
            {courses.map((course) => (
              <li key={course.id} className="flex items-center gap-3">
                <div className="relative h-9 w-14 shrink-0 overflow-hidden rounded-md bg-muted">
                  <CourseImage
                    imageUrl={course.imageUrl}
                    alt={course.title}
                    sizes="56px"
                    compact
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/admin/courses/${course.id}/edit`}
                    className="block truncate text-sm font-medium hover:underline"
                  >
                    {course.title}
                  </Link>
                  <RelativeTime
                    date={course.createdAt}
                    className="text-xs text-muted-foreground"
                  />
                </div>
                <CourseStatusBadge status={course.status} />
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
