import { Suspense } from "react";

import { getCoursesPage } from "@/app/data/course/get-all-courses";
import { getCourseCategories } from "@/app/data/course/get-course-categories";
import { CoursesExplorer } from "./_components/CoursesExplorer";
import { CoursesExplorerSkeleton } from "./_components/CoursesExplorerSkeleton";
import {
  LEVELS,
  SORTS,
  type LevelFilter,
  type SortKey,
} from "./_lib/courses-filters";

export const metadata = {
  title: "Courses | KnowSphere",
  description:
    "Browse our published courses and start learning something new today.",
};

interface PublicCoursesPageProps {
  searchParams: Promise<{
    q?: string;
    category?: string;
    level?: string;
    sort?: string;
    page?: string;
  }>;
}

export default async function PublicCoursesPage({
  searchParams,
}: PublicCoursesPageProps) {
  const params = await searchParams;

  const q = typeof params.q === "string" ? params.q : "";
  const category = typeof params.category === "string" ? params.category : "";
  const level = LEVELS.includes(params.level as LevelFilter)
    ? (params.level as LevelFilter)
    : "All";
  const sort = SORTS.includes(params.sort as SortKey)
    ? (params.sort as SortKey)
    : "newest";
  const page = Number.parseInt(params.page ?? "1", 10);

  const [catalog, categories] = await Promise.all([
    getCoursesPage({ q, category, level, sort, page }),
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
        <CoursesExplorer catalog={catalog} categories={categories} />
      </Suspense>
    </div>
  );
}
