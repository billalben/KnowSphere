import "server-only";

import type { Prisma } from "@/lib/generated/prisma/client";
import prisma from "@/lib/prisma";

import { requireAdminView } from "./require-admin";

const PAGE_SIZE = 20;

interface ReviewQuery {
  q?: string;
  rating?: number;
  page?: number;
}

export async function adminGetReviews({ q, rating, page = 1 }: ReviewQuery) {
  await requireAdminView();

  const contains = { contains: q, mode: "insensitive" } as const;
  const where: Prisma.CourseReviewWhereInput = {
    ...(rating ? { rating } : {}),
    ...(q
      ? {
          OR: [
            { comment: contains },
            { course: { title: contains } },
            { user: { name: contains } },
          ],
        }
      : {}),
  };

  const [total, items] = await Promise.all([
    prisma.courseReview.count({ where }),
    prisma.courseReview.findMany({
      where,
      orderBy: [{ createdAt: "desc" }, { id: "asc" }],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: {
        id: true,
        rating: true,
        comment: true,
        isEdited: true,
        createdAt: true,
        course: { select: { id: true, title: true } },
        user: { select: { id: true, name: true, image: true } },
      },
    }),
  ]);

  return { items, total, page, pageSize: PAGE_SIZE };
}
