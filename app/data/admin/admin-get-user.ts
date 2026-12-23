import "server-only";

import { notFound } from "next/navigation";

import { DEMO_EMAIL_DOMAIN } from "@/lib/constants/demo";
import prisma from "@/lib/prisma";

import { requireAdminView } from "./require-admin";

export async function adminGetUser(userId: string) {
  const { isDemo } = await requireAdminView();

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      role: true,
      banned: true,
      banReason: true,
      banExpires: true,
      createdAt: true,
      _count: {
        select: {
          certificates: true,
          courseReviews: true,
          lessonComments: true,
        },
      },
    },
  });

  if (!user) notFound();
  // Real people stay private: the demo only sees the fictional ones.
  if (isDemo && !user.email.endsWith(`@${DEMO_EMAIL_DOMAIN}`)) notFound();

  const paid = await prisma.enrollment.aggregate({
    where: { userId, status: "Active" },
    _sum: { amount: true },
  });

  return { ...user, paidCents: paid._sum.amount ?? 0 };
}
