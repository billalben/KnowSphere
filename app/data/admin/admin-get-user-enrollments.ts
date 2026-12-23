import "server-only";

import { DEMO_EMAIL_DOMAIN } from "@/lib/constants/demo";
import type { Prisma } from "@/lib/generated/prisma/client";
import { findPage, type PaginationInput } from "@/lib/pagination";
import prisma from "@/lib/prisma";

import { requireAdminView } from "./require-admin";

export async function adminGetUserEnrollments(
  userId: string,
  pagination: PaginationInput,
) {
  const { isDemo } = await requireAdminView();

  const where: Prisma.EnrollmentWhereInput = {
    userId,
    // Real people stay private: the demo only sees the fictional ones.
    ...(isDemo
      ? { user: { email: { endsWith: `@${DEMO_EMAIL_DOMAIN}` } } }
      : {}),
  };

  const enrollments = await findPage(
    pagination,
    () => prisma.enrollment.count({ where }),
    (range) =>
      prisma.enrollment.findMany({
        where,
        orderBy: [{ createdAt: "desc" }, { id: "asc" }],
        ...range,
        select: {
          id: true,
          status: true,
          amount: true,
          createdAt: true,
          course: {
            select: {
              id: true,
              title: true,
              courseChapters: {
                select: {
                  lessons: {
                    select: {
                      lessonProgress: {
                        where: { userId, completed: true },
                        select: { id: true },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      }),
  );

  return {
    ...enrollments,
    items: enrollments.items.map(({ course, ...enrollment }) => {
      const lessons = course.courseChapters.flatMap((c) => c.lessons);
      return {
        ...enrollment,
        course: { id: course.id, title: course.title },
        lessonsCount: lessons.length,
        completedCount: lessons.filter((l) => l.lessonProgress.length > 0)
          .length,
      };
    }),
  };
}
