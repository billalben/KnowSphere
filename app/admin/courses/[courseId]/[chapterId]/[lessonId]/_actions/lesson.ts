"use server";

import prisma from "@/lib/prisma";
import { errorResponse, successResponse } from "@/lib/responses";
import { type LessonSchemaType, lessonSchema } from "@/lib/zod-schemas";
import { z } from "zod";
import { requireAdmin } from "@/app/data/admin/require-admin";
import { createActionGuard } from "@/lib/action-guard";
import { revalidatePath } from "next/cache";
import { safeAdminLog } from "@/lib/activity/admin-log";
import {
  buildLessonFieldChanges,
  snapshotLesson,
} from "@/lib/activity/snapshots/lesson";

const isBlocked = createActionGuard({ max: 10, blockBots: true });

export async function updateLesson(lessonId: string, values: LessonSchemaType) {
  const session = await requireAdmin();

  try {
    if (await isBlocked(session.user.id)) {
      return errorResponse("Too many requests", null);
    }

    const validatedData = lessonSchema.safeParse(values);

    if (!validatedData.success) {
      return errorResponse("Invalid data", z.treeifyError(validatedData.error));
    }

    const before = await prisma.lesson.findUnique({
      where: { id: lessonId },
      select: {
        id: true,
        title: true,
        description: true,
        position: true,
        videoKey: true,
        isPreview: true,
      },
    });

    if (!before) {
      return errorResponse("Lesson not found", null);
    }

    const lesson = await prisma.lesson.update({
      where: { id: lessonId },
      data: {
        title: validatedData.data.name,
        description: validatedData.data.description || null,
        videoKey: validatedData.data.videoKey || null,
        isPreview: validatedData.data.isPreview,
      },
    });

    if (validatedData.data.videoKey) {
      await prisma.pendingUpload
        .delete({ where: { key: validatedData.data.videoKey } })
        .catch(() => {});
    }

    const beforeSnapshot = snapshotLesson(before);
    const afterSnapshot = snapshotLesson(lesson);
    const changedFields = buildLessonFieldChanges(
      beforeSnapshot,
      afterSnapshot,
    );

    if (Object.keys(changedFields).length > 0) {
      await safeAdminLog({
        action: "LESSON_UPDATED",
        entityType: "LESSON",
        entityId: lesson.id,
        entityLabel: lesson.title,
        metadata: {
          courseId: validatedData.data.courseId,
          chapterId: validatedData.data.chapterId,
          fields: changedFields,
        },
      });
    }

    revalidatePath(
      `/admin/courses/${validatedData.data.courseId}/${validatedData.data.chapterId}/${lessonId}`,
    );
    revalidatePath(`/admin/courses/${validatedData.data.courseId}/edit`);

    return successResponse("Lesson updated successfully", lesson);
  } catch {
    return errorResponse("Failed to update lesson", null);
  }
}
