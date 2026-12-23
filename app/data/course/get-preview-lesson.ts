import "server-only";

import { notFound } from "next/navigation";

import prisma from "@/lib/prisma";
import { getDownloadUrl } from "@/lib/s3/get-download-url";

/**
 * A lesson anyone may watch. Both conditions are part of the query, so a video
 * is never signed for a lesson that isn't a preview of a published course.
 */
export async function getPreviewLesson({
  slug,
  lessonId,
}: {
  slug: string;
  lessonId: string;
}) {
  const lesson = await prisma.lesson.findFirst({
    where: {
      id: lessonId,
      isPreview: true,
      chapter: { course: { slug, status: "PUBLISHED" } },
    },
    select: {
      title: true,
      description: true,
      videoKey: true,
      chapter: {
        select: {
          course: {
            select: {
              title: true,
              slug: true,
              priceCents: true,
              courseChapters: {
                orderBy: { position: "asc" },
                select: {
                  lessons: {
                    where: { isPreview: true },
                    orderBy: { position: "asc" },
                    select: { id: true, title: true },
                  },
                  _count: { select: { lessons: true } },
                },
              },
            },
          },
        },
      },
    },
  });

  if (!lesson) notFound();

  const { courseChapters, ...course } = lesson.chapter.course;

  return {
    title: lesson.title,
    description: lesson.description,
    videoUrl: await getDownloadUrl(lesson.videoKey),
    course,
    totalLessons: courseChapters.reduce((sum, c) => sum + c._count.lessons, 0),
    otherPreviews: courseChapters
      .flatMap((chapter) => chapter.lessons)
      .filter((preview) => preview.id !== lessonId),
  };
}
