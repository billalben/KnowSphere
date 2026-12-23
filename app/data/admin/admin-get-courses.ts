import "server-only";

import { CourseStatus } from "@/lib/generated/prisma/enums";
import type { Prisma } from "@/lib/generated/prisma/client";
import { findPage } from "@/lib/pagination";
import prisma from "@/lib/prisma";
import { getDownloadUrls } from "@/lib/s3/get-download-url";
import { requireAdminView } from "./require-admin";

function isCourseStatus(value: string | undefined): value is CourseStatus {
  return !!value && Object.hasOwn(CourseStatus, value);
}

interface CourseQuery {
  q?: string;
  status?: string;
  page?: number;
  pageSize?: number;
}

export async function adminGetCourses({ q, status, page, pageSize }: CourseQuery) {
  await requireAdminView();

  const where: Prisma.CourseWhereInput = {
    ...(q ? { title: { contains: q, mode: "insensitive" } } : {}),
    ...(isCourseStatus(status) ? { status } : {}),
  };

  const courses = await findPage(
    { page, pageSize },
    () => prisma.course.count({ where }),
    (range) =>
      prisma.course.findMany({
        where,
        orderBy: [{ createdAt: "desc" }, { id: "asc" }],
        ...range,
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
      }),
  );

  const imageUrls = await getDownloadUrls(courses.items.map((c) => c.fileKey));

  return {
    ...courses,
    items: courses.items.map((course, i) => ({
      ...course,
      imageUrl: imageUrls[i],
    })),
  };
}

export type tAdminCourse = Awaited<
  ReturnType<typeof adminGetCourses>
>["items"][number];
