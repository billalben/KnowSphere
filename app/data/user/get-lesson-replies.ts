import "server-only";

import prisma from "@/lib/prisma";
import { findPage } from "@/lib/pagination";
import { type tCommentPage } from "@/types/comments";

export async function getLessonReplies({
  commentId,
  viewerId,
  page,
  pageSize,
}: {
  commentId: string;
  viewerId: string;
  page?: number;
  pageSize?: number;
}): Promise<tCommentPage> {
  const where = { parentId: commentId };

  const { items: rows, ...pageInfo } = await findPage(
    { page, pageSize },
    () => prisma.lessonComment.count({ where }),
    (range) =>
      prisma.lessonComment.findMany({
        where,
        orderBy: [{ createdAt: "asc" }, { id: "asc" }],
        ...range,
        select: {
          id: true,
          content: true,
          isEdited: true,
          createdAt: true,
          user: {
            select: {
              id: true,
              name: true,
              image: true,
              role: true,
            },
          },
          _count: {
            select: {
              likes: true,
            },
          },
          likes: {
            where: { userId: viewerId },
            select: { id: true },
          },
        },
      }),
  );

  const items = rows.map((row) => ({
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
    replyCount: 0,
  }));

  return { ...pageInfo, items };
}
