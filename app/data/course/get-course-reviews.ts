import "server-only";

import prisma from "@/lib/prisma";
import { findPage, type Page, type PaginationInput } from "@/lib/pagination";
import type { tCourseReviewView } from "@/types/course-reviews";

export async function getCourseReviews(
  courseId: string,
  pagination: PaginationInput,
): Promise<Page<tCourseReviewView>> {
  const where = { courseId };

  const { items, ...page } = await findPage(
    pagination,
    () => prisma.courseReview.count({ where }),
    (range) =>
      prisma.courseReview.findMany({
        where,
        orderBy: [{ createdAt: "desc" }, { id: "asc" }],
        ...range,
        select: {
          id: true,
          rating: true,
          comment: true,
          isEdited: true,
          createdAt: true,
          updatedAt: true,
          user: {
            select: { id: true, name: true, image: true, role: true },
          },
        },
      }),
  );

  return {
    ...page,
    items: items.map(({ user, ...review }) => ({ ...review, author: user })),
  };
}

export async function getCourseRatingAggregate({
  courseId,
}: {
  courseId: string;
}): Promise<{ avg: number; count: number }> {
  const result = await prisma.courseReview.aggregate({
    where: { courseId },
    _avg: { rating: true },
    _count: { _all: true },
  });

  return {
    avg: result._avg.rating ?? 0,
    count: result._count._all,
  };
}
