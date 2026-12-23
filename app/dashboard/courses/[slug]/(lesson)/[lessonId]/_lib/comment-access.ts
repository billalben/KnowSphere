import "server-only";

import prisma from "@/lib/prisma";
import type { tLessonCommentView } from "@/types/comments";

interface tLessonContext {
  courseId: string;
  slug: string;
}

export async function getLessonContext(
  lessonId: string,
): Promise<tLessonContext | null> {
  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    select: {
      chapter: {
        select: {
          course: {
            select: { id: true, slug: true },
          },
        },
      },
    },
  });

  if (!lesson) return null;

  return {
    courseId: lesson.chapter.course.id,
    slug: lesson.chapter.course.slug,
  };
}

export async function hasCourseAccess(
  userId: string,
  role: string | null | undefined,
  courseId: string,
): Promise<boolean> {
  if (role === "admin") return true;

  const enrollment = await prisma.enrollment.findUnique({
    where: {
      userId_courseId: {
        userId,
        courseId,
      },
    },
    select: { status: true },
  });

  return enrollment?.status === "Active";
}

export async function getCommentView(
  commentId: string,
  viewerId: string,
): Promise<tLessonCommentView | null> {
  const row = await prisma.lessonComment.findUnique({
    where: { id: commentId },
    select: {
      id: true,
      content: true,
      isEdited: true,
      createdAt: true,
      user: {
        select: { id: true, name: true, image: true, role: true },
      },
      _count: {
        select: { likes: true, replies: true },
      },
      likes: {
        where: { userId: viewerId },
        select: { id: true },
      },
    },
  });

  if (!row) return null;

  return {
    id: row.id,
    content: row.content,
    isEdited: row.isEdited,
    createdAt: row.createdAt,
    author: {
      id: row.user.id,
      name: row.user.name,
      image: row.user.image,
      role: row.user.role,
    },
    likeCount: row._count.likes,
    likedByMe: row.likes.length > 0,
    replyCount: row._count.replies,
  };
}
