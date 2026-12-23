import "server-only";

import { CourseStatus } from "@/lib/generated/prisma/enums";
import type { Prisma } from "@/lib/generated/prisma/client";
import prisma from "@/lib/prisma";
import { getDownloadUrls } from "@/lib/s3/get-download-url";
import { requireAdminView } from "./require-admin";

function isCourseStatus(value: string | undefined): value is CourseStatus {
  return !!value && Object.hasOwn(CourseStatus, value);
}

const PAGE_SIZE = 20;

interface CourseQuery {
  q?: string;
  status?: string;
  page?: number;
}

export async function adminGetCourses({ q, status, page = 1 }: CourseQuery) {
  await requireAdminView();

  const where: Prisma.CourseWhereInput = {
    ...(q ? { title: { contains: q, mode: "insensitive" } } : {}),
    ...(isCourseStatus(status) ? { status } : {}),
  };

  const [total, courses] = await Promise.all([
    prisma.course.count({ where }),
    prisma.course.findMany({
    where,
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
    select: {
      id: true,
      title: true,
      smallDesc: true,
      duration: true,
      level: true,
      status: true,
      priceCents: true,
      fileKey: true,
      slug: true,
      createdAt: true,
      updatedAt: true,
      categories: {
        select: { id: true, name: true, slug: true },
        orderBy: { name: "asc" },
      },
      _count: {
        select: { enrollment: { where: { status: "Active" } } },
      },
    },
    orderBy: [{ createdAt: "desc" }, { id: "asc" }],
    }),
  ]);

  const imageUrls = await getDownloadUrls(courses.map((c) => c.fileKey));

  return {
    items: courses.map((course, i) => ({ ...course, imageUrl: imageUrls[i] })),
    total,
    page,
    pageSize: PAGE_SIZE,
  };
}

export type tAdminCourse = Awaited<
  ReturnType<typeof adminGetCourses>
>["items"][number];
