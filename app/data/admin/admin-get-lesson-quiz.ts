import "server-only";

import prisma from "@/lib/prisma";
import { requireAdminView } from "./require-admin";

type TAdminGetLessonQuizProps = {
  lessonId: string;
};

export async function adminGetLessonQuiz({
  lessonId,
}: TAdminGetLessonQuizProps) {
  await requireAdminView();

  const quiz = await prisma.quiz.findUnique({
    where: { lessonId },
    select: {
      id: true,
      questions: {
        orderBy: { position: "asc" },
        select: {
          id: true,
          text: true,
          type: true,
          position: true,
          answers: {
            orderBy: { position: "asc" },
            select: {
              id: true,
              text: true,
              isCorrect: true,
              explanation: true,
              position: true,
            },
          },
        },
      },
    },
  });

  if (!quiz) {
    return null;
  }

  return quiz;
}

export type TAdminGetLessonQuiz = NonNullable<
  Awaited<ReturnType<typeof adminGetLessonQuiz>>
>;
