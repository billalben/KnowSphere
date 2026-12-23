import type { tEnrolledCourse } from "@/app/data/user/get-my-enrolled-courses";

import { EnrolledCourseCard } from "./EnrolledCourseCard";

interface EnrolledCoursesListProps {
  courses: tEnrolledCourse[];
  emptyText: string;
}

export function EnrolledCoursesList({
  courses,
  emptyText,
}: EnrolledCoursesListProps) {
  if (courses.length === 0) {
    return (
      <p className="rounded-xl border border-dashed px-4 py-10 text-center text-sm text-muted-foreground">
        {emptyText}
      </p>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
      {courses.map((course) => (
        <EnrolledCourseCard key={course.enrollmentId} course={course} />
      ))}
    </div>
  );
}
