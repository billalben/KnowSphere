import "server-only";

import type { Prisma } from "@/lib/generated/prisma/client";
import { findPage } from "@/lib/pagination";
import prisma from "@/lib/prisma";

import { requireAdminView } from "./require-admin";

interface CategoryQuery {
  q?: string;
  page?: number;
  pageSize?: number;
}

export async function adminGetCategories({ q, page, pageSize }: CategoryQuery) {
  await requireAdminView();

  const where: Prisma.CategoryWhereInput = q
    ? { name: { contains: q, mode: "insensitive" } }
    : {};

  return findPage(
    { page, pageSize },
    () => prisma.category.count({ where }),
    (range) =>
      prisma.category.findMany({
        where,
        orderBy: [{ name: "asc" }, { id: "asc" }],
        ...range,
        select: {
          id: true,
          name: true,
          slug: true,
          updatedAt: true,
          _count: { select: { courses: true } },
        },
      }),
  );
}

export type tAdminCategory = Awaited<
  ReturnType<typeof adminGetCategories>
>["items"][number];
