import Link from "next/link";

import type { tCourse } from "@/app/data/course/get-all-courses";
import { CourseImage } from "@/components/general/CourseImage";
import { RatingBadge } from "@/components/general/RatingBadge";
import { formatDuration } from "@/lib/format/duration";

import { SampleQuiz } from "./SampleQuiz";

interface HeroPreviewProps {
  course: tCourse | null;
}

/** The most popular course, with a sample of the quiz that follows a lesson. */
export function HeroPreview({ course }: HeroPreviewProps) {
  if (!course) return <SampleQuiz />;

  return (
    <div className="mx-auto w-full max-w-lg lg:max-w-none">
      <Link
        href={`/courses/${course.slug}`}
        className="group block overflow-hidden rounded-2xl border border-border bg-card shadow-lg outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        <div className="relative aspect-video overflow-hidden bg-muted">
          <CourseImage
            imageUrl={course.imageUrl}
            alt={course.title}
            priority
            sizes="(max-width: 1024px) 100vw, 45vw"
          />
        </div>
        <div className="flex items-center justify-between gap-4 px-5 pt-4 pb-14 text-sm">
          <span className="text-muted-foreground">
            Most popular: {course.lessonsCount} lessons,{" "}
            {formatDuration(course.duration)}
          </span>
          <RatingBadge avg={course.reviewAvg} count={course.reviewCount} />
        </div>
      </Link>

      <div className="relative -mt-9 px-3 sm:ml-auto sm:w-[88%] sm:pr-0 lg:-mr-6">
        <SampleQuiz />
      </div>
    </div>
  );
}
