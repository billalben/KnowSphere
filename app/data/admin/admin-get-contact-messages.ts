import "server-only";

import { DEMO_EMAIL_DOMAIN } from "@/lib/constants/demo";
import prisma from "@/lib/prisma";

import { requireAdminView } from "./require-admin";

export async function adminGetContactMessages() {
  const { isDemo } = await requireAdminView();

  const messages = await prisma.contactMessage.findMany({
    // By account, since anyone can type any address into the contact form.
    where: isDemo
      ? { user: { email: { endsWith: `@${DEMO_EMAIL_DOMAIN}` } } }
      : undefined,
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      message: true,
      userId: true,
      createdAt: true,
    },
  });

  return messages;
}

export type tContactMessage = Awaited<
  ReturnType<typeof adminGetContactMessages>
>[number];
