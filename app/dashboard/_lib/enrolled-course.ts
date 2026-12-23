import type { tEnrolledCourse } from "@/app/data/user/get-my-enrolled-courses";

export function isCourseCompleted(course: tEnrolledCourse) {
  return (
    course.lessonsCount > 0 && course.completedCount === course.lessonsCount
  );
}

/** Where a course's main button leads, and what it says. */
export function getCourseAction(course: tEnrolledCourse) {
  const overviewHref = `/dashboard/courses/${course.slug}`;
  if (isCourseCompleted(course)) {
    return { href: overviewHref, label: "View course" };
  }

  return {
    href: course.resumeLesson
      ? `${overviewHref}/${course.resumeLesson.id}`
      : overviewHref,
    label: course.completedCount > 0 ? "Continue" : "Start course",
  };
}
