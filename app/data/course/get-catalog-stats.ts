import "server-only";

import prisma from "@/lib/prisma";

export type tCatalogStats = {
  courses: number;
  lessons: number;
  learners: number;
};

/** Live totals for the landing page. Learners have at least one active course. */
export async function getCatalogStats(): Promise<tCatalogStats> {
  const [courses, lessons, learners] = await Promise.all([
    prisma.course.count({ where: { status: "PUBLISHED" } }),
    prisma.lesson.count({
      where: { chapter: { course: { status: "PUBLISHED" } } },
    }),
    prisma.user.count({ where: { enrollment: { some: { status: "Active" } } } }),
  ]);

  return { courses, lessons, learners };
}
