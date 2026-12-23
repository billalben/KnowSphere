import "server-only";

import prisma from "@/lib/prisma";

export type tCourseCategory = {
  id: string;
  name: string;
  slug: string;
  coursesCount: number;
};

/** Categories that have at least one published course, with their counts. */
export async function getCourseCategories(): Promise<tCourseCategory[]> {
  const rows = await prisma.category.findMany({
    where: { courses: { some: { status: "PUBLISHED" } } },
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      slug: true,
      _count: { select: { courses: { where: { status: "PUBLISHED" } } } },
    },
  });

  return rows.map(({ _count, ...category }) => ({
    ...category,
    coursesCount: _count.courses,
  }));
}
