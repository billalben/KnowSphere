import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";

import type { tCourse } from "@/app/data/course/get-all-courses";
import { buttonVariants } from "@/components/ui/button";

import { CourseCard } from "../courses/_components/CourseCard";

interface PopularCoursesProps {
  courses: tCourse[];
}

export function PopularCourses({ courses }: PopularCoursesProps) {
  if (courses.length === 0) return null;

  return (
    <section className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="text-2xl font-bold tracking-tight md:text-3xl">
          Popular right now
        </h2>
        <Link
          href="/courses?sort=popular"
          className={buttonVariants({ variant: "ghost" })}
        >
          See all courses
          <ArrowRightIcon />
        </Link>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {courses.map((course) => (
          <CourseCard key={course.id} course={course} />
        ))}
      </div>
    </section>
  );
}
