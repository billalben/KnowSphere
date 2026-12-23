import Link from "next/link";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";

import { FinishCourseButton } from "./FinishCourseButton";

interface LessonNavProps {
  courseSlug: string;
  prevLessonId: string | null;
  nextLessonId: string | null;
  /** Another lesson still to do, offered once there is no next lesson. */
  unfinishedLessonId: string | null;
}

export function LessonNav({
  courseSlug,
  prevLessonId,
  nextLessonId,
  unfinishedLessonId,
}: LessonNavProps) {
  const base = `/dashboard/courses/${courseSlug}`;
  const forwardId = nextLessonId ?? unfinishedLessonId;

  return (
    <div className="flex w-full flex-wrap items-center gap-2 *:flex-1 sm:w-auto sm:*:flex-none">
      {prevLessonId ? (
        <Link
          href={`${base}/${prevLessonId}`}
          className={buttonVariants({ variant: "outline", size: "lg" })}
        >
          <ChevronLeftIcon className="size-4" />
          Previous
        </Link>
      ) : null}

      {forwardId ? (
        <Link
          href={`${base}/${forwardId}`}
          className={buttonVariants({ size: "lg" })}
        >
          {nextLessonId ? "Next" : "Go to unfinished lesson"}
          <ChevronRightIcon className="size-4" />
        </Link>
      ) : (
        <FinishCourseButton courseSlug={courseSlug} />
      )}
    </div>
  );
}
