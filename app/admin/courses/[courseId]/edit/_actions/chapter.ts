"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireAdmin } from "@/app/data/admin/require-admin";
import { adminLog } from "@/lib/activity/admin-log";
import prisma from "@/lib/prisma";
import { isCompletePermutation } from "@/lib/reorder";
import { errorResponse, successResponse } from "@/lib/responses";
import { deleteObject } from "@/lib/s3/discard-upload";
import { type ChapterSchemaType, chapterSchema } from "@/lib/zod-schemas";

export async function createChapter(values: ChapterSchemaType) {
  await requireAdmin();

  try {
    const validatedData = chapterSchema.safeParse(values);

    if (!validatedData.success) {
      return errorResponse("Invalid data", z.treeifyError(validatedData.error));
    }

    await prisma.$transaction(async (tx) => {
      const maxPosition = await tx.courseChapter.findFirst({
        where: { courseId: validatedData.data.courseId },
        select: { position: true },
        orderBy: { position: "desc" },
      });

      const created = await tx.courseChapter.create({
        data: {
          title: validatedData.data.name,
          position: (maxPosition?.position ?? 0) + 1,
          courseId: validatedData.data.courseId,
        },
        select: { id: true, title: true },
      });

      await adminLog(
        {
          action: "CHAPTER_CREATED",
          entityType: "CHAPTER",
          entityId: created.id,
          entityLabel: created.title,
          metadata: {
            courseId: validatedData.data.courseId,
            position: (maxPosition?.position ?? 0) + 1,
          },
        },
        tx,
      );
    });

    revalidatePath(`/admin/courses/${validatedData.data.courseId}/edit`);

    return successResponse("Chapter created successfully", null);
  } catch {
    return errorResponse("Failed to create chapter", null);
  }
}

interface iReorderChaptersProps {
  courseId: string;
  chapters: { id: string; position: number }[];
}

export async function reorderChapters({
  courseId,
  chapters,
}: iReorderChaptersProps) {
  try {
    if (!chapters || chapters.length === 0) {
      return errorResponse("No chapters provided", null);
    }

    if (!courseId) {
      return errorResponse("Course ID is required", null);
    }

    await requireAdmin();

    const existingChapters = await prisma.courseChapter.findMany({
      where: { courseId },
      select: { id: true },
    });

    if (
      !isCompletePermutation(
        chapters,
        existingChapters.map((chapter) => chapter.id),
        1,
      )
    ) {
      return errorResponse("Invalid chapter order", null);
    }

    // Two-step update to avoid unique constraint violations on (courseId, position):
    // first move every row to a temporary negative position, then set final positions.
    const tempUpdates = chapters.map((chapter, index) =>
      prisma.courseChapter.update({
        where: { id: chapter.id },
        data: { position: -(index + 1) },
      }),
    );
    const finalUpdates = chapters.map((chapter) =>
      prisma.courseChapter.update({
        where: { id: chapter.id },
        data: { position: chapter.position },
      }),
    );

    await prisma.$transaction([...tempUpdates, ...finalUpdates]);

    revalidatePath(`/admin/courses/${courseId}/edit`);

    return successResponse("Chapters reordered successfully", finalUpdates);
  } catch {
    return errorResponse("Failed to reorder chapters", null);
  }
}

export async function deleteChapter({
  courseId,
  chapterId,
}: {
  courseId: string;
  chapterId: string;
}) {
  await requireAdmin();

  try {
    const courseWithChapters = await prisma.course.findUnique({
      where: { id: courseId },
      select: {
        courseChapters: {
          orderBy: { position: "asc" },
          select: {
            id: true,
            position: true,
            title: true,
            lessons: { select: { videoKey: true } },
          },
        },
      },
    });

    if (!courseWithChapters) {
      return errorResponse("Course chapters not found", null);
    }

    const chapters = courseWithChapters.courseChapters;

    if (chapters.length === 0) {
      return errorResponse("No chapters found", null);
    }

    const chapterToDelete = chapters.find(
      (chapter) => chapter.id === chapterId,
    );
    if (!chapterToDelete) {
      return errorResponse("Chapter not found", null);
    }

    const chapterToDeleteVideos = chapterToDelete.lessons.map(
      (l) => l.videoKey,
    );

    const remainingChapters = chapters.filter(
      (chapter) => chapter.id !== chapterId,
    );

    // Two-step reposition to avoid @@unique([courseId, position]) violations:
    // move remaining chapters to temporary negative positions, delete the
    // target, then set final positions. Without temp moves, sequential updates
    // would clash with the not-yet-deleted chapter's position (and with each
    // other mid-transaction), throwing inside $transaction.
    await prisma.$transaction(async (tx) => {
      await Promise.all(
        remainingChapters.map((chapter, index) =>
          tx.courseChapter.update({
            where: { id: chapter.id },
            data: { position: -(index + 1) },
          }),
        ),
      );

      await tx.courseChapter.delete({ where: { id: chapterId } });

      await Promise.all(
        remainingChapters.map((chapter, index) =>
          tx.courseChapter.update({
            where: { id: chapter.id },
            data: { position: index + 1 },
          }),
        ),
      );

      await adminLog(
        {
          action: "CHAPTER_DELETED",
          entityType: "CHAPTER",
          entityId: chapterId,
          entityLabel: chapterToDelete.title,
          metadata: { courseId },
        },
        tx,
      );
    });

    const keysToDelete = chapterToDeleteVideos.filter(
      (k): k is string => Boolean(k),
    );
    if (keysToDelete.length > 0) {
      await Promise.all(keysToDelete.map(deleteObject));
      await prisma.pendingUpload
        .deleteMany({ where: { key: { in: keysToDelete } } })
        .catch(() => {});
    }

    revalidatePath(`/admin/courses/${courseId}/edit`);

    return successResponse("Chapter deleted successfully", null);
  } catch {
    return errorResponse("Failed to delete chapter", null);
  }
}
