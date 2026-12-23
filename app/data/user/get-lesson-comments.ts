import "server-only";

import prisma from "@/lib/prisma";
import { findPage } from "@/lib/pagination";
import { type tCommentPage, type tCommentSort } from "@/types/comments";

export async function getLessonComments({
  lessonId,
  viewerId,
  page,
  pageSize,
  sort = "newest",
}: {
  lessonId: string;
  viewerId: string;
  page?: number;
  pageSize?: number;
  sort?: tCommentSort;
}): Promise<tCommentPage> {
  const where = { lessonId, parentId: null };
  const orderBy =
    sort === "newest"
      ? [{ createdAt: "desc" as const }, { id: "desc" as const }]
      : [{ createdAt: "asc" as const }, { id: "asc" as const }];

  const { items: rows, ...pageInfo } = await findPage(
    { page, pageSize },
    () => prisma.lessonComment.count({ where }),
    (range) =>
      prisma.lessonComment.findMany({
        where,
        orderBy,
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
              replies: true,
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
    replyCount: row._count.replies,
  }));

  return { ...pageInfo, items };
}
