import "server-only";

import { DEMO_EMAIL_DOMAIN } from "@/lib/constants/demo";
import type { Prisma } from "@/lib/generated/prisma/client";
import { findPage } from "@/lib/pagination";
import prisma from "@/lib/prisma";

import { requireAdminView } from "./require-admin";

interface ContactMessageQuery {
  q?: string;
  page?: number;
  pageSize?: number;
}

export async function adminGetContactMessages({
  q,
  page,
  pageSize,
}: ContactMessageQuery) {
  const { isDemo } = await requireAdminView();

  const contains = { contains: q, mode: "insensitive" } as const;
  const where: Prisma.ContactMessageWhereInput = {
    // By account, since anyone can type any address into the contact form.
    ...(isDemo
      ? { user: { email: { endsWith: `@${DEMO_EMAIL_DOMAIN}` } } }
      : {}),
    ...(q
      ? { OR: [{ name: contains }, { email: contains }, { message: contains }] }
      : {}),
  };

  return findPage(
    { page, pageSize },
    () => prisma.contactMessage.count({ where }),
    (range) =>
      prisma.contactMessage.findMany({
        where,
        orderBy: [{ createdAt: "desc" }, { id: "asc" }],
        ...range,
        select: {
          id: true,
          name: true,
          email: true,
          message: true,
          userId: true,
          createdAt: true,
        },
      }),
  );
}

export type tContactMessage = Awaited<
  ReturnType<typeof adminGetContactMessages>
>["items"][number];
