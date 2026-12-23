import { getCoursesPage } from "@/app/data/course/get-all-courses";
import { getCatalogStats } from "@/app/data/course/get-catalog-stats";
import { getCourseCategories } from "@/app/data/course/get-course-categories";

import { getOptionalSession } from "./_lib/get-optional-session";
import { ClosingCta } from "./_components/ClosingCta";
import { FAQ } from "./_components/FAQ";
import { Hero } from "./_components/Hero";
import { HowItWorks } from "./_components/HowItWorks";
import { PopularCourses } from "./_components/PopularCourses";
import { TopicLinks } from "./_components/TopicLinks";

const POPULAR_COURSES_COUNT = 3;

export default async function Page() {
  const [session, stats, categories, popular] = await Promise.all([
    getOptionalSession(),
    getCatalogStats(),
    getCourseCategories(),
    getCoursesPage({ sort: "popular", pageSize: POPULAR_COURSES_COUNT }),
  ]);
  const isAuthenticated = Boolean(session?.user);

  return (
    <>
      <Hero
        isAuthenticated={isAuthenticated}
        stats={stats}
        course={popular.items[0] ?? null}
      />
      <div className="space-y-20 py-16 md:space-y-28 md:py-24">
        <PopularCourses courses={popular.items} />
        <TopicLinks categories={categories} />
        <HowItWorks />
        <FAQ />
        <ClosingCta isAuthenticated={isAuthenticated} />
      </div>
    </>
  );
}
