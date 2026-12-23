import Link from "next/link";
import { PlayCircleIcon } from "lucide-react";

import type { tEnrolledCourse } from "@/app/data/user/get-my-enrolled-courses";
import { CourseImage } from "@/components/general/CourseImage";
import { CourseProgress } from "@/components/general/CourseProgress";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface ContinueLearningCardProps {
  course: tEnrolledCourse;
}

export function ContinueLearningCard({ course }: ContinueLearningCardProps) {
  const { resumeLesson } = course;
  if (!resumeLesson) return null;

  return (
    <Card className="gap-0 overflow-hidden p-0 md:flex-row">
      <div className="relative aspect-video overflow-hidden bg-muted md:aspect-auto md:w-2/5 md:max-w-sm">
        <CourseImage
          imageUrl={course.imageUrl}
          alt={course.title}
          sizes="(max-width: 768px) 100vw, 384px"
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-5 p-5 md:p-6">
        <div className="space-y-1">
          <h3 className="text-lg font-semibold tracking-tight text-balance md:text-xl">
            {course.title}
          </h3>
          <p className="text-sm text-muted-foreground">
            {course.completedCount > 0 ? "Next lesson" : "First lesson"}:{" "}
            <span className="text-foreground">{resumeLesson.title}</span>
          </p>
        </div>

        <CourseProgress
          completed={course.completedCount}
          total={course.lessonsCount}
        />

        <Link
          href={`/dashboard/courses/${course.slug}/${resumeLesson.id}`}
          className={buttonVariants({
            size: "lg",
            className: "w-full sm:w-fit",
          })}
        >
          <PlayCircleIcon className="size-4" />
          {course.completedCount > 0 ? "Continue learning" : "Start learning"}
        </Link>
      </div>
    </Card>
  );
}
