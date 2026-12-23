"use server";

import { getLessonComments } from "@/app/data/user/get-lesson-comments";
import { getLessonReplies } from "@/app/data/user/get-lesson-replies";
import { requireUser } from "@/app/data/user/require-user";
import prisma from "@/lib/prisma";
import { errorResponse, successResponse } from "@/lib/responses";
import type { tApiResponse } from "@/types/api";
import type { tCommentPage, tCommentSort } from "@/types/comments";

import { getLessonContext, hasCourseAccess } from "../_lib/comment-access";

export async function getCommentsPageAction({
  lessonId,
  page,
  pageSize,
  sort,
}: {
  lessonId: string;
  page: number;
  pageSize: number;
  sort: tCommentSort;
}): Promise<tApiResponse<tCommentPage | null>> {
  const session = await requireUser();

  try {
    const context = await getLessonContext(lessonId);
    if (!context) {
      return errorResponse("Lesson not found", null);
    }

    if (
      !(await hasCourseAccess(session.user.id, session.user.role, context.courseId))
    ) {
      return errorResponse("You are not enrolled in this course", null);
    }

    const pageData = await getLessonComments({
      lessonId,
      viewerId: session.user.id,
      page,
      pageSize,
      sort,
    });
    return successResponse("Comments loaded", pageData);
  } catch {
    return errorResponse("Failed to load comments", null);
  }
}

export async function getRepliesPageAction({
  commentId,
  page,
  pageSize,
}: {
  commentId: string;
  page: number;
  pageSize?: number;
}): Promise<tApiResponse<tCommentPage | null>> {
  const session = await requireUser();

  try {
    const comment = await prisma.lessonComment.findUnique({
      where: { id: commentId },
      select: {
        lesson: {
          select: {
            chapter: {
              select: {
                course: { select: { id: true } },
              },
            },
          },
        },
      },
    });

    if (!comment) {
      return errorResponse("Comment not found", null);
    }

    const courseId = comment.lesson.chapter.course.id;

    if (!(await hasCourseAccess(session.user.id, session.user.role, courseId))) {
      return errorResponse("You are not enrolled in this course", null);
    }

    const pageData = await getLessonReplies({
      commentId,
      viewerId: session.user.id,
      page,
      pageSize,
    });
    return successResponse("Replies loaded", pageData);
  } catch {
    return errorResponse("Failed to load replies", null);
  }
}
