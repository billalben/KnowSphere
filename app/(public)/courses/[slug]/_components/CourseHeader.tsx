import Link from "next/link";

import type { tCourseDetail } from "@/app/data/course/get-course-by-slug";
import { LevelBadge } from "@/components/general/LevelBadge";
import { RatingBadge } from "@/components/general/RatingBadge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/format/date";
import { getInitials } from "@/lib/format/initials";

interface CourseHeaderProps {
  course: tCourseDetail;
  ratingAvg: number;
  ratingCount: number;
}

export function CourseHeader({
  course,
  ratingAvg,
  ratingCount,
}: CourseHeaderProps) {
  const { user: instructor } = course;
  const coursesCount = instructor._count.courses;

  return (
    <header className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <LevelBadge level={course.level} />
        {course.categories.map((category) => (
          <Badge
            key={category.id}
            variant="secondary"
            render={<Link href={`/courses?category=${category.slug}`} />}
          >
            {category.name}
          </Badge>
        ))}
      </div>

      <div className="space-y-3">
        <h1 className="text-3xl leading-tight font-bold tracking-tight text-balance md:text-4xl">
          {course.title}
        </h1>
        <p className="text-base leading-relaxed text-muted-foreground md:text-lg">
          {course.smallDesc}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
        <div className="flex items-center gap-3">
          <Avatar size="lg">
            <AvatarImage src={instructor.image ?? ""} alt="" />
            <AvatarFallback>{getInitials(instructor.name)}</AvatarFallback>
          </Avatar>
          <div>
            <p className="font-medium">Taught by {instructor.name}</p>
            <p className="text-muted-foreground">
              {coursesCount} {coursesCount === 1 ? "course" : "courses"} on
              KnowSphere
            </p>
          </div>
        </div>
        <RatingBadge avg={ratingAvg} count={ratingCount} className="text-sm" />
        <p className="text-muted-foreground">
          Updated {formatDate(course.updatedAt)}
        </p>
      </div>
    </header>
  );
}
