import Link from "next/link";
import { ArrowRightIcon, BookOpenIcon, ClockIcon } from "lucide-react";

import { CourseImage } from "@/components/general/CourseImage";
import { CourseProgress } from "@/components/general/CourseProgress";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { tEnrolledCourse } from "@/app/data/user/get-my-enrolled-courses";
import { formatDuration } from "@/lib/format/duration";
import { formatEnumLabel } from "@/lib/format/enum-label";

import { getCourseAction, isCourseCompleted } from "../_lib/enrolled-course";

interface EnrolledCourseCardProps {
  course: tEnrolledCourse;
}

export function EnrolledCourseCard({ course }: EnrolledCourseCardProps) {
  const isCompleted = isCourseCompleted(course);
  const action = getCourseAction(course);
  const chapterWord = course.chaptersCount === 1 ? "chapter" : "chapters";

  return (
    <Card className="group flex flex-col overflow-hidden pt-0">
      <div className="relative aspect-video w-full overflow-hidden bg-muted">
        <CourseImage
          imageUrl={course.imageUrl}
          alt={course.title}
          sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
          imageClassName="transition-transform duration-500 group-hover:scale-105"
        />
      </div>

      <CardContent className="flex flex-1 flex-col gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <Badge variant="secondary">{formatEnumLabel(course.level)}</Badge>
            <span className="inline-flex items-center gap-1 text-muted-foreground">
              <BookOpenIcon className="size-3" aria-hidden />
              {course.chaptersCount} {chapterWord}
            </span>
            <span className="inline-flex items-center gap-1 text-muted-foreground">
              <ClockIcon className="size-3" aria-hidden />
              {formatDuration(course.duration)}
            </span>
          </div>

          <h3 className="line-clamp-2 text-lg font-semibold leading-tight tracking-tight">
            <Link
              href={`/dashboard/courses/${course.slug}`}
              className="transition-colors hover:text-primary hover:underline underline-offset-4"
            >
              {course.title}
            </Link>
          </h3>
          <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
            {course.smallDesc}
          </p>
        </div>

        <div className="mt-auto space-y-4 border-t pt-4">
          <CourseProgress
            completed={course.completedCount}
            total={course.lessonsCount}
          />
          <Link
            href={action.href}
            className={buttonVariants({
              variant: isCompleted ? "outline" : "default",
              className: "w-full",
            })}
          >
            {action.label}
            <ArrowRightIcon className="size-4" />
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
