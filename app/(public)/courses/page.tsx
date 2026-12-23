import { Suspense } from "react";

import { getCoursesPage } from "@/app/data/course/get-all-courses";
import { getCourseCategories } from "@/app/data/course/get-course-categories";
import { readPage, readParam, type SearchParams } from "@/lib/list-params";
import { readListPreferences } from "@/lib/read-list-preferences";

import { CoursesExplorer } from "./_components/CoursesExplorer";
import { CoursesExplorerSkeleton } from "./_components/CoursesExplorerSkeleton";
import { LEVELS, SORTS } from "./_lib/courses-filters";

export const metadata = {
  title: "Courses",
  description:
    "Browse our published courses and start learning something new today.",
};

export default async function PublicCoursesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const [params, { view, pageSize }] = await Promise.all([
    searchParams,
    readListPreferences("learner"),
  ]);

  const [catalog, categories] = await Promise.all([
    getCoursesPage({
      q: readParam(params, "q"),
      category: readParam(params, "category"),
      level: LEVELS.find((level) => level === readParam(params, "level")),
      sort: SORTS.find((sort) => sort === readParam(params, "sort")),
      page: readPage(params),
      pageSize,
    }),
    getCourseCategories(),
  ]);

  return (
    <div className="space-y-8 pt-24 pb-12 md:pt-28 md:pb-16">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
          Courses
        </h1>
        <p className="max-w-2xl text-muted-foreground md:text-lg">
          Filter by topic or level, or search for something specific.
        </p>
      </header>

      <Suspense fallback={<CoursesExplorerSkeleton />}>
        <CoursesExplorer
          catalog={catalog}
          categories={categories}
          view={view}
        />
      </Suspense>
    </div>
  );
}
