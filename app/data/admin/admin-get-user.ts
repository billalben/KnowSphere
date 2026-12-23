import "server-only";

import { notFound } from "next/navigation";

import prisma from "@/lib/prisma";

import { requireAdmin } from "./require-admin";

export async function adminGetUser(userId: string) {
  await requireAdmin();

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      role: true,
      banned: true,
      banReason: true,
      banExpires: true,
      createdAt: true,
      _count: {
        select: {
          certificates: true,
          courseReviews: true,
          lessonComments: true,
        },
      },
      enrollment: {
        orderBy: { createdAt: "desc" },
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
      },
    },
  });

  if (!user) notFound();

  const { enrollment, ...details } = user;

  return {
    ...details,
    enrollments: enrollment.map(({ course, ...rest }) => {
      const lessons = course.courseChapters.flatMap((c) => c.lessons);
      return {
        ...rest,
        course: { id: course.id, title: course.title },
        lessonsCount: lessons.length,
        completedCount: lessons.filter((l) => l.lessonProgress.length > 0)
          .length,
      };
    }),
  };
}

export type tAdminUserDetail = Awaited<ReturnType<typeof adminGetUser>>;
