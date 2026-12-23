"use client";

import { CourseImage } from "@/components/general/CourseImage";
import { LevelBadge } from "@/components/general/LevelBadge";
import { RatingBadge } from "@/components/general/RatingBadge";
import { cn } from "@/lib/utils";
import { formatPrice } from "@/lib/format/price";
import { ClockIcon, PlayCircleIcon } from "lucide-react";
import Link from "next/link";

import { type tCourse } from "@/app/data/course/get-all-courses";
import { formatDuration } from "@/lib/format/duration";

interface CourseCardProps {
  course: tCourse;
  className?: string;
}

export function CourseCard({ course, className }: CourseCardProps) {
  return (
    <Link
      href={`/courses/${course.slug}`}
      className={cn(
        "group flex flex-col overflow-hidden rounded-xl bg-card text-card-foreground border border-border shadow-xs transition-all duration-300 hover:border-primary/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        className,
      )}
    >
      <div className="relative aspect-video w-full overflow-hidden bg-muted">
        <CourseImage
          imageUrl={course.imageUrl}
          alt={course.title}
          compact
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          imageClassName="transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-linear-to-t from-black/30 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

        <LevelBadge
          level={course.level}
          onImage
          className="absolute top-3 left-3"
        />
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        {course.categories.length > 0 ? (
          <p className="-mb-1.5 truncate text-xs text-muted-foreground">
            {course.categories.map((category) => category.name).join(", ")}
          </p>
        ) : null}

        <h3 className="line-clamp-2 text-base font-semibold leading-snug group-hover:text-primary transition-colors">
          {course.title}
        </h3>

        <p className="line-clamp-2 flex-1 text-sm leading-relaxed text-muted-foreground">
          {course.smallDesc}
        </p>

        {course.reviewCount > 0 ? (
          <div className="flex">
            <RatingBadge avg={course.reviewAvg} count={course.reviewCount} />
          </div>
        ) : null}

        <div className="flex items-center justify-between border-t border-border pt-3 text-xs text-muted-foreground">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <ClockIcon className="size-3.5" />
              {formatDuration(course.duration)}
            </span>
            <span className="flex items-center gap-1">
              <PlayCircleIcon className="size-3.5" />
              {course.lessonsCount}{" "}
              {course.lessonsCount === 1 ? "lesson" : "lessons"}
            </span>
          </div>
          <span className="text-base font-semibold text-foreground tabular-nums">
            {formatPrice(course.priceCents)}
          </span>
        </div>
      </div>
    </Link>
  );
}
