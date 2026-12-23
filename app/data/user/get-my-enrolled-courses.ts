import "server-only";

import prisma from "@/lib/prisma";
import { getResumeLessonId } from "@/lib/progress/get-resume-lesson-id";
import { getDownloadUrls } from "@/lib/s3/get-download-url";
import { requireUser } from "./require-user";

export type tEnrolledCourse = {
  enrollmentId: string;
  id: string;
  slug: string;
  title: string;
  smallDesc: string;
  imageUrl: string | null;
  level: "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
  duration: number;
  chaptersCount: number;
  lessonsCount: number;
  completedCount: number;
  resumeLesson: { id: string; title: string } | null;
  lastActivityAt: Date;
};

export async function getMyEnrolledCourses(): Promise<tEnrolledCourse[]> {
  const session = await requireUser();

  const enrollments = await prisma.enrollment.findMany({
    where: {
      userId: session.user.id,
      status: "Active",
      // Drafts can't be opened by learners, so don't list them.
      course: { status: { not: "DRAFT" } },
    },
    select: {
      id: true,
      updatedAt: true,
      course: {
        select: {
          id: true,
          slug: true,
          title: true,
          smallDesc: true,
          fileKey: true,
          level: true,
          duration: true,
          courseChapters: {
            orderBy: { position: "asc" },
            select: {
              lessons: {
                orderBy: { position: "asc" },
                select: {
                  id: true,
                  title: true,
                  lessonProgress: {
                    where: { userId: session.user.id },
                    select: {
                      completed: true,
                      lastWatchedAt: true,
                      updatedAt: true,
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

  const imageUrls = await getDownloadUrls(
    enrollments.map((e) => e.course.fileKey),
  );

  const courses = enrollments.map((enrollment, i) => {
    const chapters = enrollment.course.courseChapters;
    const lessons = chapters.flatMap((chapter) =>
      chapter.lessons.map((lesson) => ({
        id: lesson.id,
        title: lesson.title,
        completed: lesson.lessonProgress[0]?.completed ?? false,
        lastWatchedAt: lesson.lessonProgress[0]?.lastWatchedAt ?? null,
        updatedAt: lesson.lessonProgress[0]?.updatedAt ?? null,
      })),
    );
    const lessonsCount = lessons.length;
    const completedCount = lessons.filter((lesson) => lesson.completed).length;
    const resumeLessonId = getResumeLessonId(lessons);
    const resumeLesson = lessons.find((lesson) => lesson.id === resumeLessonId);
    const lastActivityAt = lessons.reduce(
      (latest, { updatedAt }) =>
        updatedAt && updatedAt > latest ? updatedAt : latest,
      enrollment.updatedAt,
    );

    return {
      enrollmentId: enrollment.id,
      id: enrollment.course.id,
      slug: enrollment.course.slug,
      title: enrollment.course.title,
      smallDesc: enrollment.course.smallDesc,
      imageUrl: imageUrls[i],
      level: enrollment.course.level,
      duration: enrollment.course.duration,
      chaptersCount: chapters.length,
      lessonsCount,
      completedCount,
      resumeLesson: resumeLesson
        ? { id: resumeLesson.id, title: resumeLesson.title }
        : null,
      lastActivityAt,
    };
  });

  return courses.sort(
    (a, b) =>
      b.lastActivityAt.getTime() - a.lastActivityAt.getTime() ||
      a.title.localeCompare(b.title),
  );
}
