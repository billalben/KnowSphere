import "server-only";

import prisma from "@/lib/prisma";
import type { Prisma } from "@/lib/generated/prisma/client";
import { findPage, type Page, type PaginationInput } from "@/lib/pagination";
import { getDownloadUrls } from "@/lib/s3/get-download-url";

import { requireUser } from "./require-user";

export type tWishlistCourse = {
  id: string;
  slug: string;
  title: string;
  smallDesc: string;
  duration: number;
  level: "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  priceCents: number;
  imageUrl: string | null;
  createdAt: Date;
  updatedAt: Date;
  categories: { id: string; name: string; slug: string }[];
  lessonsCount: number;
  chaptersCount: number;
  reviewAvg: number;
  reviewCount: number;
  isEnrolled: boolean;
  wishlistItemId: string;
  savedAt: Date;
};

export async function getMyWishlistCourses(
  pagination: PaginationInput,
): Promise<Page<tWishlistCourse>> {
  const session = await requireUser();
  const where = {
    userId: session.user.id,
    course: { status: "PUBLISHED" },
  } satisfies Prisma.WishlistItemWhereInput;

  const { items: rows, ...page } = await findPage(
    pagination,
    () => prisma.wishlistItem.count({ where }),
    (range) =>
      prisma.wishlistItem.findMany({
        where,
        orderBy: [{ createdAt: "desc" }, { id: "asc" }],
        ...range,
        select: {
          id: true,
          createdAt: true,
          course: {
            select: {
              id: true,
              slug: true,
              title: true,
              smallDesc: true,
              duration: true,
              level: true,
              status: true,
              priceCents: true,
              fileKey: true,
              createdAt: true,
              updatedAt: true,
              categories: {
                select: { id: true, name: true, slug: true },
                orderBy: { name: "asc" },
              },
              courseChapters: {
                select: {
                  lessons: { select: { id: true } },
                },
              },
              courseReviews: { select: { rating: true } },
              enrollment: {
                where: { userId: session.user.id, status: "Active" },
                select: { id: true },
              },
            },
          },
        },
      }),
  );

  const imageUrls = await getDownloadUrls(rows.map((r) => r.course.fileKey));

  const items: tWishlistCourse[] = rows.map((row, i) => {
    const ratings = row.course.courseReviews;
    const reviewCount = ratings.length;
    const reviewAvg =
      reviewCount === 0
        ? 0
        : ratings.reduce((acc, r) => acc + r.rating, 0) / reviewCount;

    return {
      id: row.course.id,
      slug: row.course.slug,
      title: row.course.title,
      smallDesc: row.course.smallDesc,
      duration: row.course.duration,
      level: row.course.level,
      status: row.course.status,
      priceCents: row.course.priceCents,
      imageUrl: imageUrls[i],
      createdAt: row.course.createdAt,
      updatedAt: row.course.updatedAt,
      categories: row.course.categories,
      lessonsCount: row.course.courseChapters.reduce(
        (acc, chapter) => acc + chapter.lessons.length,
        0,
      ),
      chaptersCount: row.course.courseChapters.length,
      reviewAvg,
      reviewCount,
      isEnrolled: row.course.enrollment.length > 0,
      wishlistItemId: row.id,
      savedAt: row.createdAt,
    };
  });

  return { ...page, items };
}
