import "server-only";

import prisma from "@/lib/prisma";

import { requireUser } from "./require-user";

/**
 * Browser tab title for a course the learner is enrolled in. Null for anyone
 * else, so a title can't leak from a course they may not open.
 */
export async function getLearningTitle(slug: string, lessonId?: string) {
  const { user } = await requireUser();

  const course = await prisma.course.findFirst({
    where: {
      slug,
      status: { not: "DRAFT" },
      enrollment: { some: { userId: user.id, status: "Active" } },
    },
    select: { title: true },
  });
  if (!course || !lessonId) return course?.title ?? null;

  const lesson = await prisma.lesson.findFirst({
    where: { id: lessonId, chapter: { course: { slug } } },
    select: { title: true },
  });
  return lesson ? `${lesson.title} · ${course.title}` : course.title;
}
