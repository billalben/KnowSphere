import "server-only";

import type { Prisma } from "@/lib/generated/prisma/client";
import { DEMO_EMAIL_DOMAIN } from "@/lib/constants/demo";
import { findPage } from "@/lib/pagination";
import prisma from "@/lib/prisma";

import { requireAdminView } from "./require-admin";

interface UserQuery {
  q?: string;
  role?: string;
  status?: string;
  page?: number;
  pageSize?: number;
}

export async function adminGetUsers({ q, role, status, page, pageSize }: UserQuery) {
  const { isDemo } = await requireAdminView();

  const conditions: Prisma.UserWhereInput[] = [];
  // Real people stay private: the demo only sees the fictional ones.
  if (isDemo) conditions.push({ email: { endsWith: `@${DEMO_EMAIL_DOMAIN}` } });
  if (q) {
    conditions.push({
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { email: { contains: q, mode: "insensitive" } },
      ],
    });
  }
  if (role === "admin") conditions.push({ role: "admin" });
  if (role === "user") {
    // Accounts that signed up before roles existed have none.
    conditions.push({ OR: [{ role: null }, { role: { not: "admin" } }] });
  }
  if (status === "banned") conditions.push({ banned: true });
  if (status === "active") {
    conditions.push({ OR: [{ banned: null }, { banned: false }] });
  }
  const where: Prisma.UserWhereInput = { AND: conditions };

  return findPage(
    { page, pageSize },
    () => prisma.user.count({ where }),
    (range) =>
      prisma.user.findMany({
        where,
        orderBy: [{ createdAt: "desc" }, { id: "asc" }],
        ...range,
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
          role: true,
          banned: true,
          createdAt: true,
          _count: {
            select: { enrollment: { where: { status: "Active" } } },
          },
        },
      }),
  );
}
