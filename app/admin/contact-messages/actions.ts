"use server";

import { revalidatePath } from "next/cache";

import prisma from "@/lib/prisma";
import { errorResponse, successResponse } from "@/lib/responses";
import { requireAdmin } from "@/app/data/admin/require-admin";
import { createActionGuard } from "@/lib/action-guard";
import { safeAdminLog } from "@/lib/activity/admin-log";

const isBlocked = createActionGuard({ max: 5, blockBots: true });

export async function deleteContactMessage({
  messageId,
}: {
  messageId: string;
}) {
  const session = await requireAdmin();

  try {
    if (await isBlocked(session.user.id)) {
      return errorResponse("Too many requests", null);
    }

    const message = await prisma.contactMessage.findUnique({
      where: { id: messageId },
      select: { id: true, name: true, email: true },
    });

    if (!message) {
      return errorResponse("Message not found", null);
    }

    await prisma.contactMessage.delete({
      where: { id: messageId },
    });

    await safeAdminLog({
      action: "CONTACT_MESSAGE_DELETED",
      entityType: "CONTACT_MESSAGE",
      entityId: message.id,
      entityLabel: `${message.name} <${message.email}>`,
    });

    revalidatePath("/admin/contact-messages");

    return successResponse("Message deleted successfully", null);
  } catch {
    return errorResponse("Failed to delete message", null);
  }
}
