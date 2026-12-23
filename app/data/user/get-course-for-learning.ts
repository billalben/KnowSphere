import "server-only";

import { notFound, redirect } from "next/navigation";

import prisma from "@/lib/prisma";
import { getResumeLessonId } from "@/lib/progress/get-resume-lesson-id";
import { getDownloadUrl } from "@/lib/s3/get-download-url";
import { requireUser } from "./require-user";

export type tCourseForLearningLesson = {
  id: string;
  title: string;
  description: string | null;
  videoUrl: string | null;
  position: number;
  completed: boolean;
  /** Seconds into the video where the learner stopped. */
  positionSeconds: number;
};

export type tCourseForLearningChapter = {
  id: string;
  title: string;
  position: number;
  lessons: tCourseForLearningLesson[];
};

export type tCourseForLearning = {
  id: string;
  title: string;
  slug: string;
  smallDesc: string;
  imageUrl: string | null;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  /** False for admins looking around without an enrollment. */
  isEnrolled: boolean;
  resumeLessonId: string | null;
  courseChapters: tCourseForLearningChapter[];
};

export async function getCourseForLearning({
  slug,
  currentLessonId,
}: {
  slug: string;
  /**
   * When set, only this lesson's video is signed. Signing every lesson's video
   * on every call is wasteful and hands out shareable URLs for the whole course.
   */
  currentLessonId?: string;
}): Promise<tCourseForLearning> {
  const session = await requireUser();

  const course = await prisma.course.findUnique({
    where: { slug },
    select: {
      id: true,
      title: true,
      slug: true,
      smallDesc: true,
      fileKey: true,
      status: true,
      courseChapters: {
        orderBy: { position: "asc" },
        select: {
          id: true,
          title: true,
          position: true,
          lessons: {
            orderBy: { position: "asc" },
            select: {
              id: true,
              title: true,
              description: true,
              videoKey: true,
              position: true,
              lessonProgress: {
                where: { userId: session.user.id },
                select: {
                  completed: true,
                  positionSeconds: true,
                  lastWatchedAt: true,
                },
              },
            },
          },
        },
      },
    },
  });

  // Archiving only removes a course from the catalog. Learners who already
  // enrolled keep access; the enrollment check below covers everyone else.
  // Admins can also open drafts, to check them before publishing.
  if (
    !course ||
    (course.status === "DRAFT" && session.user.role !== "admin")
  ) {
    notFound();
  }

  const enrollment = await prisma.enrollment.findUnique({
    where: {
      userId_courseId: {
        userId: session.user.id,
        courseId: course.id,
      },
    },
    select: { status: true },
  });

  const isEnrolled = enrollment?.status === "Active";

  if (!isEnrolled && session.user.role !== "admin") {
    redirect(`/courses/${slug}`);
  }

  const lessons = course.courseChapters.flatMap((c) => c.lessons);

  const currentVideoKey = currentLessonId
    ? (lessons.find((l) => l.id === currentLessonId)?.videoKey ?? null)
    : null;

  const [imageUrl, currentVideoUrl] = await Promise.all([
    getDownloadUrl(course.fileKey),
    getDownloadUrl(currentVideoKey),
  ]);

  return {
    id: course.id,
    title: course.title,
    slug: course.slug,
    smallDesc: course.smallDesc,
    imageUrl,
    status: course.status,
    isEnrolled,
    resumeLessonId: getResumeLessonId(
      lessons.map((lesson) => ({
        id: lesson.id,
        completed: lesson.lessonProgress[0]?.completed ?? false,
        lastWatchedAt: lesson.lessonProgress[0]?.lastWatchedAt ?? null,
      })),
    ),
    courseChapters: course.courseChapters.map((chapter) => ({
      id: chapter.id,
      title: chapter.title,
      position: chapter.position,
      lessons: chapter.lessons.map((lesson) => ({
        id: lesson.id,
        title: lesson.title,
        description: lesson.description,
        videoUrl: lesson.id === currentLessonId ? currentVideoUrl : null,
        position: lesson.position,
        completed: lesson.lessonProgress[0]?.completed ?? false,
        positionSeconds: lesson.lessonProgress[0]?.positionSeconds ?? 0,
      })),
    })),
  };
}
