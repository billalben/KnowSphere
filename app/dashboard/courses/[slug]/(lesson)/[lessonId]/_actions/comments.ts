"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { createActionGuard } from "@/lib/action-guard";
import prisma from "@/lib/prisma";
import { errorResponse, successResponse } from "@/lib/responses";
import { requireFullAccount } from "@/app/data/user/require-full-account";
import { type tLessonCommentView } from "@/types/comments";
import { type tApiResponse } from "@/types/api";

import {
  getCommentView,
  getLessonContext,
  hasCourseAccess,
} from "../_lib/comment-access";

const contentSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, "Comment cannot be empty")
    .max(1000, "Comment must be at most 1000 characters"),
});

const isBlocked = createActionGuard({ max: 60 });

export async function createCommentAction({
  lessonId,
  content,
}: {
  lessonId: string;
  content: string;
}): Promise<tApiResponse<tLessonCommentView | null>> {
  const session = await requireFullAccount();

  try {
    if (await isBlocked(session.user.id)) {
      return errorResponse("Too many requests. Please try again later.", null);
    }

    const parsed = contentSchema.safeParse({ content });
    if (!parsed.success) {
      return errorResponse("Invalid comment", null);
    }

    const context = await getLessonContext(lessonId);
    if (!context) {
      return errorResponse("Lesson not found", null);
    }

    if (
      !(await hasCourseAccess(session.user.id, session.user.role, context.courseId))
    ) {
      return errorResponse("You are not enrolled in this course", null);
    }

    const comment = await prisma.lessonComment.create({
      data: {
        content: parsed.data.content,
        userId: session.user.id,
        lessonId,
      },
    });

    revalidatePath(`/dashboard/courses/${context.slug}/${lessonId}`);

    const view: tLessonCommentView = {
      id: comment.id,
      content: comment.content,
      isEdited: false,
      createdAt: comment.createdAt,
      author: {
        id: session.user.id,
        name: session.user.name,
        image: session.user.image ?? null,
        role: session.user.role ?? null,
      },
      likeCount: 0,
      likedByMe: false,
      replyCount: 0,
    };

    return successResponse("Comment added", view);
  } catch {
    return errorResponse("Failed to add comment", null);
  }
}

export async function createReplyAction({
  commentId,
  content,
}: {
  commentId: string;
  content: string;
}): Promise<tApiResponse<tLessonCommentView | null>> {
  const session = await requireFullAccount();

  try {
    if (await isBlocked(session.user.id)) {
      return errorResponse("Too many requests. Please try again later.", null);
    }

    const parsed = contentSchema.safeParse({ content });
    if (!parsed.success) {
      return errorResponse("Invalid comment", null);
    }

    const parent = await prisma.lessonComment.findUnique({
      where: { id: commentId },
      select: {
        id: true,
        parentId: true,
        lessonId: true,
        lesson: {
          select: {
            chapter: {
              select: {
                course: { select: { id: true, slug: true } },
              },
            },
          },
        },
      },
    });

    if (!parent) {
      return errorResponse("Comment not found", null);
    }

    if (parent.parentId !== null) {
      return errorResponse("Cannot reply to a reply", null);
    }

    const courseId = parent.lesson.chapter.course.id;
    const slug = parent.lesson.chapter.course.slug;

    if (!(await hasCourseAccess(session.user.id, session.user.role, courseId))) {
      return errorResponse("You are not enrolled in this course", null);
    }

    const reply = await prisma.lessonComment.create({
      data: {
        content: parsed.data.content,
        userId: session.user.id,
        lessonId: parent.lessonId,
        parentId: parent.id,
      },
    });

    revalidatePath(`/dashboard/courses/${slug}/${parent.lessonId}`);

    const view = await getCommentView(reply.id, session.user.id);

    return successResponse("Reply added", view);
  } catch {
    return errorResponse("Failed to add reply", null);
  }
}

export async function editCommentAction({
  commentId,
  content,
}: {
  commentId: string;
  content: string;
}): Promise<tApiResponse<tLessonCommentView | null>> {
  const session = await requireFullAccount();

  try {
    const parsed = contentSchema.safeParse({ content });
    if (!parsed.success) {
      return errorResponse("Invalid comment", null);
    }

    const comment = await prisma.lessonComment.findUnique({
      where: { id: commentId },
      select: {
        id: true,
        userId: true,
        lessonId: true,
        lesson: {
          select: {
            chapter: {
              select: {
                course: { select: { slug: true } },
              },
            },
          },
        },
      },
    });

    if (!comment) {
      return errorResponse("Comment not found", null);
    }

    if (comment.userId !== session.user.id) {
      return errorResponse("You can only edit your own comments", null);
    }

    await prisma.lessonComment.update({
      where: { id: commentId },
      data: { content: parsed.data.content, isEdited: true },
    });

    revalidatePath(
      `/dashboard/courses/${comment.lesson.chapter.course.slug}/${comment.lessonId}`,
    );

    const view = await getCommentView(commentId, session.user.id);

    return successResponse("Comment updated", view);
  } catch {
    return errorResponse("Failed to update comment", null);
  }
}

export async function deleteCommentAction({
  commentId,
}: {
  commentId: string;
}): Promise<tApiResponse<null>> {
  const session = await requireFullAccount();

  try {
    const comment = await prisma.lessonComment.findUnique({
      where: { id: commentId },
      select: {
        id: true,
        userId: true,
        lessonId: true,
        lesson: {
          select: {
            chapter: {
              select: {
                course: { select: { slug: true } },
              },
            },
          },
        },
      },
    });

    if (!comment) {
      return errorResponse("Comment not found", null);
    }

    if (comment.userId !== session.user.id && session.user.role !== "admin") {
      return errorResponse("You are not allowed to delete this comment", null);
    }

    await prisma.lessonComment.delete({
      where: { id: commentId },
    });

    revalidatePath(
      `/dashboard/courses/${comment.lesson.chapter.course.slug}/${comment.lessonId}`,
    );

    return successResponse("Comment deleted", null);
  } catch {
    return errorResponse("Failed to delete comment", null);
  }
}

export async function toggleCommentLikeAction({
  commentId,
}: {
  commentId: string;
}): Promise<tApiResponse<{ likeCount: number; likedByMe: boolean } | null>> {
  const session = await requireFullAccount();

  try {
    if (await isBlocked(session.user.id)) {
      return errorResponse("Too many requests. Please try again later.", null);
    }

    const comment = await prisma.lessonComment.findUnique({
      where: { id: commentId },
      select: {
        id: true,
        lesson: {
          select: {
            chapter: {
              select: {
                course: { select: { id: true, slug: true } },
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

    const existing = await prisma.lessonCommentLike.findUnique({
      where: {
        userId_commentId: {
          userId: session.user.id,
          commentId,
        },
      },
    });

    if (existing) {
      await prisma.lessonCommentLike.delete({
        where: { id: existing.id },
      });
    } else {
      try {
        await prisma.lessonCommentLike.create({
          data: {
            userId: session.user.id,
            commentId,
          },
        });
      } catch {
        // Unique constraint raced — the like already exists.
      }
    }

    const likeCount = await prisma.lessonCommentLike.count({
      where: { commentId },
    });

    return successResponse("Like updated", {
      likeCount,
      likedByMe: !existing,
    });
  } catch {
    return errorResponse("Failed to update like", null);
  }
}
