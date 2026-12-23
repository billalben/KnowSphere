import "server-only";

import type { Prisma } from "@/lib/generated/prisma/client";
import prisma from "@/lib/prisma";
import { findPage, type Page } from "@/lib/pagination";
import { getDownloadUrls } from "@/lib/s3/get-download-url";

export type tCourseLevel = "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
export type tCourseStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";

export type tCourse = {
  id: string;
  title: string;
  smallDesc: string;
  duration: number;
  level: tCourseLevel;
  status: tCourseStatus;
  priceCents: number;
  imageUrl: string | null;
  slug: string;
  createdAt: Date;
  updatedAt: Date;
  categories: { id: string; name: string; slug: string }[];
  lessonsCount: number;
  chaptersCount: number;
  reviewAvg: number;
  reviewCount: number;
};

export type tCourseSort =
  | "newest"
  | "popular"
  | "rating"
  | "price-asc"
  | "price-desc"
  | "duration-asc"
  | "duration-desc";

export type tCourseLevelFilter = "All" | "Beginner" | "Intermediate" | "Advanced";

/** Sorted from aggregates, which Prisma can't do in a course query. */
type tComputedSort = "popular" | "rating";

const ORDER_BY: Record<
  Exclude<tCourseSort, tComputedSort>,
  Prisma.CourseOrderByWithRelationInput[]
> = {
  newest: [{ createdAt: "desc" }, { updatedAt: "desc" }, { id: "desc" }],
  "price-asc": [{ priceCents: "asc" }, { id: "asc" }],
  "price-desc": [{ priceCents: "desc" }, { id: "desc" }],
  "duration-asc": [{ duration: "asc" }, { id: "asc" }],
  "duration-desc": [{ duration: "desc" }, { id: "desc" }],
};

const COURSE_SELECT = {
  id: true,
  title: true,
  smallDesc: true,
  duration: true,
  level: true,
  status: true,
  priceCents: true,
  fileKey: true,
  slug: true,
  createdAt: true,
  updatedAt: true,
  categories: {
    select: { id: true, name: true, slug: true },
    orderBy: { name: "asc" },
  },
  courseChapters: {
    select: { lessons: { select: { id: true } } },
  },
} satisfies Prisma.CourseSelect;

/** Every matching course id, best first. Ties go to the newest course. */
async function getRankedCourseIds(
  where: Prisma.CourseWhereInput,
  sort: tComputedSort,
): Promise<string[]> {
  const [courses, ranked] = await Promise.all([
    prisma.course.findMany({
      where,
      orderBy: ORDER_BY.newest,
      select: { id: true },
    }),
    sort === "popular"
      ? prisma.enrollment
          .groupBy({
            by: ["courseId"],
            where: { status: "Active", course: where },
            _count: { _all: true },
          })
          .then((rows) =>
            rows.map((row) => ({
              id: row.courseId,
              score: row._count._all,
              votes: 0,
            })),
          )
      : prisma.courseReview
          .groupBy({
            by: ["courseId"],
            where: { course: where },
            _avg: { rating: true },
            _count: { _all: true },
          })
          .then((rows) =>
            rows.map((row) => ({
              id: row.courseId,
              score: row._avg.rating ?? 0,
              votes: row._count._all,
            })),
          ),
  ]);

  const byId = new Map(ranked.map((row) => [row.id, row]));
  const none = { score: 0, votes: 0 };

  return courses
    .map(({ id }) => ({ id, ...(byId.get(id) ?? none) }))
    .sort((a, b) => b.score - a.score || b.votes - a.votes)
    .map(({ id }) => id);
}

export async function getCoursesPage({
  q = "",
  category = "",
  level = "All",
  sort = "newest",
  page,
  pageSize,
}: {
  q?: string;
  /** Category slug. Empty means every category. */
  category?: string;
  level?: tCourseLevelFilter;
  sort?: tCourseSort;
  page?: number;
  pageSize?: number;
} = {}): Promise<Page<tCourse>> {
  const query = q.trim();
  const where: Prisma.CourseWhereInput = {
    status: "PUBLISHED",
    ...(level !== "All"
      ? { level: level.toUpperCase() as tCourseLevel }
      : {}),
    ...(category ? { categories: { some: { slug: category } } } : {}),
    ...(query
      ? {
          OR: [
            { title: { contains: query, mode: "insensitive" } },
            { smallDesc: { contains: query, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const { items: rows, ...pageInfo } = await findPage(
    { page, pageSize },
    () => prisma.course.count({ where }),
    async (range) => {
      if (sort !== "popular" && sort !== "rating") {
        return prisma.course.findMany({
          where,
          orderBy: ORDER_BY[sort] ?? ORDER_BY.newest,
          ...range,
          select: COURSE_SELECT,
        });
      }

      const ids = (await getRankedCourseIds(where, sort)).slice(
        range.skip,
        range.skip + range.take,
      );
      const courses = await prisma.course.findMany({
        where: { ...where, id: { in: ids } },
        select: COURSE_SELECT,
      });
      return courses.toSorted((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
    },
  );
  const courseIds = rows.map((row) => row.id);

  const [imageUrls, ratingRows] = await Promise.all([
    getDownloadUrls(rows.map((row) => row.fileKey)),
    courseIds.length > 0
      ? prisma.courseReview.groupBy({
          by: ["courseId"],
          where: { courseId: { in: courseIds } },
          _avg: { rating: true },
          _count: { _all: true },
        })
      : Promise.resolve(
          [] as {
            courseId: string;
            _avg: { rating: number | null };
            _count: { _all: number };
          }[],
        ),
  ]);

  const ratingsByCourse = new Map(
    ratingRows.map((row) => [
      row.courseId,
      { avg: row._avg.rating ?? 0, count: row._count._all },
    ]),
  );

  const items: tCourse[] = rows.map((course, i) => {
    const rating = ratingsByCourse.get(course.id);

    return {
      id: course.id,
      title: course.title,
      smallDesc: course.smallDesc,
      duration: course.duration,
      level: course.level,
      status: course.status,
      priceCents: course.priceCents,
      imageUrl: imageUrls[i],
      slug: course.slug,
      createdAt: course.createdAt,
      updatedAt: course.updatedAt,
      categories: course.categories,
      lessonsCount: course.courseChapters.reduce(
        (acc, chapter) => acc + chapter.lessons.length,
        0,
      ),
      chaptersCount: course.courseChapters.length,
      reviewAvg: rating?.avg ?? 0,
      reviewCount: rating?.count ?? 0,
    };
  });

  return { ...pageInfo, items };
}
