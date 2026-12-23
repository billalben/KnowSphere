import Link from "next/link";
import { BookOpenIcon } from "lucide-react";

import { getMyEnrolledCourses } from "@/app/data/user/get-my-enrolled-courses";
import { EmptyState } from "@/components/general/EmptyState";
import { ViewSwitch } from "@/components/list/ViewSwitch";
import { buttonVariants } from "@/components/ui/button";
import { readPage, readParam, type SearchParams } from "@/lib/list-params";
import { slicePage } from "@/lib/pagination";
import { readListPreferences } from "@/lib/read-list-preferences";

import { ContinueLearningCard } from "./_components/ContinueLearningCard";
import { EnrolledCoursesList } from "./_components/EnrolledCoursesList";
import { EnrolledCoursesTabs } from "./_components/EnrolledCoursesTabs";
import { LearningStats } from "./_components/LearningStats";
import { COURSE_TABS } from "./_lib/course-tabs";
import { isCourseCompleted } from "./_lib/enrolled-course";

export const metadata = {
  title: "My Learning",
  description: "Pick up where you left off.",
};

const COURSES_ANCHOR = "courses";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const [params, { view, pageSize }, courses] = await Promise.all([
    searchParams,
    readListPreferences("learner"),
    getMyEnrolledCourses(),
  ]);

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

  const completed = courses.filter(isCourseCompleted);
  const inProgress = courses.filter((course) => !isCourseCompleted(course));
  // Courses arrive with the latest activity first.
  const current = inProgress.find((course) => course.resumeLesson);
  const tab =
    COURSE_TABS.find((value) => value === readParam(params, "tab")) ??
    (inProgress.length > 0 ? "in-progress" : "completed");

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

      <section id={COURSES_ANCHOR} className="scroll-mt-4 space-y-4">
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
          tab={tab}
          inProgressCount={inProgress.length}
          completedCount={completed.length}
          actions={<ViewSwitch area="learner" view={view} />}
        >
          <EnrolledCoursesList
            courses={slicePage(tab === "completed" ? completed : inProgress, {
              page: readPage(params),
              pageSize,
            })}
            view={view}
            emptyText={
              tab === "completed"
                ? "Courses you finish show up here."
                : "You have finished every course you started."
            }
            anchor={COURSES_ANCHOR}
          />
        </EnrolledCoursesTabs>
      </section>
    </div>
  );
}
