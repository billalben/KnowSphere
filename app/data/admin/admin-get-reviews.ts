import "server-only";

import { DEMO_EMAIL_DOMAIN } from "@/lib/constants/demo";
import type { Prisma } from "@/lib/generated/prisma/client";
import { findPage } from "@/lib/pagination";
import prisma from "@/lib/prisma";

import { requireAdminView } from "./require-admin";

interface ReviewQuery {
  q?: string;
  rating?: number;
  page?: number;
  pageSize?: number;
}

export async function adminGetReviews({ q, rating, page, pageSize }: ReviewQuery) {
  const { isDemo } = await requireAdminView();

  const contains = { contains: q, mode: "insensitive" } as const;
  const where: Prisma.CourseReviewWhereInput = {
    ...(isDemo
      ? { user: { email: { endsWith: `@${DEMO_EMAIL_DOMAIN}` } } }
      : {}),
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

  return findPage(
    { page, pageSize },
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
          course: { select: { id: true, title: true } },
          user: { select: { id: true, name: true, image: true } },
        },
      }),
  );
}
