import Link from "next/link";
import { ChevronLeftIcon, PlayCircleIcon } from "lucide-react";

import { CourseImage } from "@/components/general/CourseImage";
import { CourseProgress } from "@/components/general/CourseProgress";
import { Button } from "@/components/ui/button";

interface CourseOverviewHeaderProps {
  slug: string;
  title: string;
  smallDesc: string;
  imageUrl: string | null;
  resumeLessonId: string | null;
  completedCount: number;
  totalLessons: number;
}

export function CourseOverviewHeader({
  slug,
  title,
  smallDesc,
  imageUrl,
  resumeLessonId,
  completedCount,
  totalLessons,
}: CourseOverviewHeaderProps) {
  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <ChevronLeftIcon className="size-4" aria-hidden />
          Back to My Learning
        </Link>
      </div>

      <div className="flex flex-col gap-6 md:flex-row">
        <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-xl border bg-muted md:w-2/5 md:max-w-sm md:self-start">
          <CourseImage
            imageUrl={imageUrl}
            alt={title}
            sizes="(max-width: 768px) 100vw, 384px"
          />
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-5">
          <div className="space-y-2">
            <h1 className="text-2xl leading-tight font-bold tracking-tight text-balance md:text-3xl">
              {title}
            </h1>
            <p className="max-w-prose leading-relaxed text-muted-foreground">
              {smallDesc}
            </p>
          </div>

          {totalLessons > 0 ? (
            <CourseProgress
              completed={completedCount}
              total={totalLessons}
              className="max-w-md"
            />
          ) : null}

          {resumeLessonId ? (
            <Button
              size="lg"
              className="w-full sm:w-fit"
              nativeButton={false}
              render={
                <Link href={`/dashboard/courses/${slug}/${resumeLessonId}`} />
              }
            >
              <PlayCircleIcon className="size-4" />
              {completedCount === 0
                ? "Start course"
                : completedCount < totalLessons
                  ? "Continue learning"
                  : "Watch again"}
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
