import "server-only";

import type { Prisma } from "@/lib/generated/prisma/client";
import { DEMO_EMAIL_DOMAIN } from "@/lib/constants/demo";
import prisma from "@/lib/prisma";

import { requireAdminView } from "./require-admin";

const PAGE_SIZE = 20;

interface UserQuery {
  q?: string;
  role?: string;
  status?: string;
  page?: number;
}

export async function adminGetUsers({ q, role, status, page = 1 }: UserQuery) {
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

  const [total, items] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      orderBy: [{ createdAt: "desc" }, { id: "asc" }],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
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
  ]);

  return { items, total, page, pageSize: PAGE_SIZE };
}
