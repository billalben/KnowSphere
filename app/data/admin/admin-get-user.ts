import "server-only";

import { notFound } from "next/navigation";

import { DEMO_EMAIL_DOMAIN } from "@/lib/constants/demo";
import prisma from "@/lib/prisma";

import { requireAdminView } from "./require-admin";

export async function adminGetUser(userId: string) {
  const { isDemo } = await requireAdminView();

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
  // Real people stay private: the demo only sees the fictional ones.
  if (isDemo && !user.email.endsWith(`@${DEMO_EMAIL_DOMAIN}`)) notFound();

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
