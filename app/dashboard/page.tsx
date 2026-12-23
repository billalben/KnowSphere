import Link from "next/link";
import { BookOpenIcon } from "lucide-react";

import {
  getMyEnrolledCourses,
  type tEnrolledCourse,
} from "@/app/data/user/get-my-enrolled-courses";
import { EmptyState } from "@/components/general/EmptyState";
import { buttonVariants } from "@/components/ui/button";

import { ContinueLearningCard } from "./_components/ContinueLearningCard";
import { EnrolledCoursesList } from "./_components/EnrolledCoursesList";
import { EnrolledCoursesTabs } from "./_components/EnrolledCoursesTabs";
import { LearningStats } from "./_components/LearningStats";

export const metadata = {
  title: "My Learning | KnowSphere",
  description: "Pick up where you left off.",
};

function isCompleted(course: tEnrolledCourse) {
  return course.lessonsCount > 0 && course.completedCount === course.lessonsCount;
}

export default async function DashboardPage() {
  const courses = await getMyEnrolledCourses();

  if (courses.length === 0) {
    return (
      <EmptyState
        fill
        icon={BookOpenIcon}
        title="No courses yet"
        description="You haven't enrolled in any courses. Browse the catalog to get started."
        action={
          <Link href="/courses" className={buttonVariants()}>
            Browse courses
          </Link>
        }
      />
    );
  }

  const completed = courses.filter(isCompleted);
  const inProgress = courses.filter((course) => !isCompleted(course));
  // Courses arrive with the latest activity first.
  const current = inProgress.find((course) => course.resumeLesson);

  return (
    <div className="space-y-8">
      <h1 className="sr-only">My Learning</h1>

      {current ? (
        <section className="space-y-4">
          <h2 className="text-2xl font-bold tracking-tight">
            Pick up where you left off
          </h2>
          <ContinueLearningCard course={current} />
        </section>
      ) : null}

      <LearningStats
        stats={[
          { label: "In progress", value: inProgress.length },
          {
            label: "Lessons done",
            value: courses.reduce((sum, c) => sum + c.completedCount, 0),
          },
          { label: "Courses finished", value: completed.length },
        ]}
      />

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-semibold tracking-tight">Your courses</h2>
          <Link
            href="/courses"
            className="text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            Browse more
          </Link>
        </div>
        <EnrolledCoursesTabs
          inProgressCount={inProgress.length}
          completedCount={completed.length}
          inProgress={
            <EnrolledCoursesList
              courses={inProgress}
              emptyText="You have finished every course you started."
            />
          }
          completed={
            <EnrolledCoursesList
              courses={completed}
              emptyText="Courses you finish show up here."
            />
          }
        />
      </section>
    </div>
  );
}
