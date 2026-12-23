"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireAdmin } from "@/app/data/admin/require-admin";
import { adminLog } from "@/lib/activity/admin-log";
import prisma from "@/lib/prisma";
import { isCompletePermutation } from "@/lib/reorder";
import { errorResponse, successResponse } from "@/lib/responses";
import { deleteObject } from "@/lib/s3/discard-upload";
import { type LessonSchemaType, lessonSchema } from "@/lib/zod-schemas";

export async function createLesson(values: LessonSchemaType) {
  await requireAdmin();

  try {
    const validatedData = lessonSchema.safeParse(values);

    if (!validatedData.success) {
      return errorResponse("Invalid data", z.treeifyError(validatedData.error));
    }

    await prisma.$transaction(async (tx) => {
      const maxPosition = await tx.lesson.findFirst({
        where: { chapterId: validatedData.data.chapterId },
        select: { position: true },
        orderBy: { position: "desc" },
      });

      const created = await tx.lesson.create({
        data: {
            title: validatedData.data.name,
            description: validatedData.data.description,
            videoKey: validatedData.data.videoKey,
            isPreview: validatedData.data.isPreview,
            position: (maxPosition?.position ?? 0) + 1,
            chapterId: validatedData.data.chapterId,
          },
          select: { id: true, title: true },
        });

        if (validatedData.data.videoKey) {
          await tx.pendingUpload
            .delete({ where: { key: validatedData.data.videoKey } })
            .catch(() => {});
        }

      await adminLog(
        {
          action: "LESSON_CREATED",
          entityType: "LESSON",
          entityId: created.id,
          entityLabel: created.title,
          metadata: {
            courseId: validatedData.data.courseId,
            chapterId: validatedData.data.chapterId,
          },
        },
        tx,
      );
    });

    revalidatePath(`/admin/courses/${validatedData.data.courseId}/edit`);

    return successResponse("Lesson created successfully", null);
  } catch {
    return errorResponse("Failed to create lesson", null);
  }
}

interface iReorderLessonsProps {
  courseId: string;
  lessons: { id: string; position: number }[];
  chapterId: string;
}

export async function reorderLessons({
  courseId,
  lessons,
  chapterId,
}: iReorderLessonsProps) {
  try {
    if (!lessons || lessons.length === 0) {
      return errorResponse("No lessons provided", null);
    }

    if (!chapterId) {
      return errorResponse("Chapter ID is required", null);
    }

    await requireAdmin();

    const chapter = await prisma.courseChapter.findUnique({
      where: { id: chapterId },
      select: { courseId: true, lessons: { select: { id: true } } },
    });

    if (!chapter || chapter.courseId !== courseId) {
      return errorResponse("Chapter not found", null);
    }

    if (
      !isCompletePermutation(
        lessons,
        chapter.lessons.map((lesson) => lesson.id),
        1,
      )
    ) {
      return errorResponse("Invalid lesson order", null);
    }

    // Two-step update to avoid unique constraint violations on (chapterId, position):
    // first move every row to a temporary negative position, then set final positions.
    const tempUpdates = lessons.map((lesson, index) =>
      prisma.lesson.update({
        where: { id: lesson.id },
        data: { position: -(index + 1) },
      }),
    );
    const finalUpdates = lessons.map((lesson) =>
      prisma.lesson.update({
        where: { id: lesson.id },
        data: { position: lesson.position },
      }),
    );

    await prisma.$transaction([...tempUpdates, ...finalUpdates]);

    revalidatePath(`/admin/courses/${courseId}/edit`);

    return successResponse("Lessons reordered successfully", finalUpdates);
  } catch {
    return errorResponse("Failed to reorder lessons", null);
  }
}

export async function deleteLesson({
  courseId,
  chapterId,
  lessonId,
}: {
  courseId: string;
  chapterId: string;
  lessonId: string;
}) {
  await requireAdmin();

  try {
    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      select: { videoKey: true },
    });

    if (!lesson) {
      return errorResponse("Lesson not found", null);
    }

    const chapterwithlessons = await prisma.courseChapter.findUnique({
      where: { id: chapterId },
      select: {
        lessons: {
          orderBy: { position: "asc" },
          select: { id: true, position: true, title: true },
        },
      },
    });

    if (!chapterwithlessons) {
      return errorResponse("Chapter not found", null);
    }

    const lessons = chapterwithlessons.lessons;

    if (lessons.length === 0) {
      return errorResponse("No lessons found", null);
    }

    const lessonToDelete = lessons.find((l) => l.id === lessonId);
    if (!lessonToDelete) {
      return errorResponse("Lesson not found", null);
    }

    const remainingLessons = lessons.filter((l) => l.id !== lessonId);

    // Two-step reposition to avoid @@unique([chapterId, position]) violations:
    // move remaining lessons to temporary negative positions, delete the target,
    // then set final positions. Order matters — the deleted lesson keeps its
    // position until the delete runs, so direct repositioning would clash.
    await prisma.$transaction(async (tx) => {
      await Promise.all(
        remainingLessons.map((lesson, index) =>
          tx.lesson.update({
            where: { id: lesson.id },
            data: { position: -(index + 1) },
          }),
        ),
      );

      await tx.lesson.delete({ where: { id: lessonId } });

      await Promise.all(
        remainingLessons.map((lesson, index) =>
          tx.lesson.update({
            where: { id: lesson.id },
            data: { position: index + 1 },
          }),
        ),
      );

      await adminLog(
        {
          action: "LESSON_DELETED",
          entityType: "LESSON",
          entityId: lessonId,
          entityLabel: lessonToDelete.title,
          metadata: { courseId, chapterId },
        },
        tx,
      );
    });

    if (lesson.videoKey) {
      await deleteObject(lesson.videoKey);
      await prisma.pendingUpload
        .delete({ where: { key: lesson.videoKey } })
        .catch(() => {});
    }

    revalidatePath(`/admin/courses/${courseId}/edit`);

    return successResponse("Lesson deleted successfully", null);
  } catch {
    return errorResponse("Failed to delete lesson", null);
  }
}

