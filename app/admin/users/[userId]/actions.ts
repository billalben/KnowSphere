"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { z } from "zod";

import { requireAdmin } from "@/app/data/admin/require-admin";
import { createActionGuard } from "@/lib/action-guard";
import { safeAdminLog } from "@/lib/activity/admin-log";
import { auth } from "@/lib/auth";
import { isDemoRole } from "@/lib/demo/roles";
import prisma from "@/lib/prisma";
import { errorResponse, successResponse } from "@/lib/responses";
import type { tApiResponse } from "@/types/api";

const isBlocked = createActionGuard({ max: 10, blockBots: true });

const DAY_IN_SECONDS = 24 * 60 * 60;
/** Any fixed number: it names the lock that serializes role changes. */
const ROLE_CHANGE_LOCK = 720_416;

const roleSchema = z.object({
  userId: z.string().min(1),
  role: z.enum(["user", "admin"]),
});

const banSchema = z.object({
  userId: z.string().min(1),
  reason: z.string().trim().min(3, "Give a short reason").max(200),
  days: z.number().int().min(1).max(365).nullable(),
});

function findTarget(userId: string) {
  return prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, name: true, role: true, banned: true },
  });
}

function refreshUser(userId: string) {
  revalidatePath("/admin/users");
  revalidatePath(`/admin/users/${userId}`);
}

export async function setUserRoleAction(
  input: z.infer<typeof roleSchema>,
): Promise<tApiResponse<null>> {
  const session = await requireAdmin();

  try {
    if (await isBlocked(session.user.id)) {
      return errorResponse("Too many requests", null);
    }

    const parsed = roleSchema.safeParse(input);
    if (!parsed.success) return errorResponse("Invalid data", null);
    const { userId, role } = parsed.data;

    if (userId === session.user.id) {
      return errorResponse("You can't change your own role", null);
    }

    const target = await findTarget(userId);
    if (!target) return errorResponse("User not found", null);
    if (isDemoRole(target.role)) {
      return errorResponse("The demo accounts can't be changed", null);
    }
    const from = target.role ?? "user";
    if (from === role) return errorResponse("They already have that role", null);
    if (role === "admin" && target.banned) {
      return errorResponse("Lift the ban before making them an admin", null);
    }

    // One role change at a time, so two admins demoting each other at the same
    // moment can't leave the site without one.
    const isLastAdmin = await prisma.$transaction(async (tx) => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(${ROLE_CHANGE_LOCK})`;

      if (role !== "admin") {
        const otherAdmins = await tx.user.count({
          where: { role: "admin", id: { not: userId } },
        });
        if (otherAdmins === 0) return true;
      }

      // Checks again that the caller is still an admin.
      await auth.api.setRole({
        body: { userId, role },
        headers: await headers(),
      });
      return false;
    });
    if (isLastAdmin) {
      return errorResponse("The site needs at least one admin", null);
    }

    await safeAdminLog({
      action: "USER_ROLE_CHANGED",
      entityType: "USER",
      entityId: target.id,
      entityLabel: target.name,
      metadata: { fields: { role: { from, to: role } } },
    });
    refreshUser(userId);

    return successResponse(
      role === "admin"
        ? `${target.name} is now an admin`
        : `${target.name} is no longer an admin`,
      null,
    );
  } catch {
    return errorResponse("Failed to change the role", null);
  }
}

export async function banUserAction(
  input: z.infer<typeof banSchema>,
): Promise<tApiResponse<null>> {
  const session = await requireAdmin();

  try {
    if (await isBlocked(session.user.id)) {
      return errorResponse("Too many requests", null);
    }

    const parsed = banSchema.safeParse(input);
    if (!parsed.success) {
      return errorResponse(parsed.error.issues[0].message, null);
    }
    const { userId, reason, days } = parsed.data;

    if (userId === session.user.id) {
      return errorResponse("You can't ban yourself", null);
    }

    const target = await findTarget(userId);
    if (!target) return errorResponse("User not found", null);
    if (isDemoRole(target.role)) {
      return errorResponse("The demo accounts can't be changed", null);
    }
    if (target.role === "admin") {
      return errorResponse("Remove their admin role before banning them", null);
    }

    // Also signs them out everywhere.
    await auth.api.banUser({
      body: {
        userId,
        banReason: reason,
        banExpiresIn: days ? days * DAY_IN_SECONDS : undefined,
      },
      headers: await headers(),
    });

    await safeAdminLog({
      action: "USER_BANNED",
      entityType: "USER",
      entityId: target.id,
      entityLabel: target.name,
      metadata: { reason, days },
    });
    refreshUser(userId);

    return successResponse(`${target.name} is banned`, null);
  } catch {
    return errorResponse("Failed to ban the user", null);
  }
}

export async function unbanUserAction({
  userId,
}: {
  userId: string;
}): Promise<tApiResponse<null>> {
  const session = await requireAdmin();

  try {
    if (await isBlocked(session.user.id)) {
      return errorResponse("Too many requests", null);
    }

    const target = await findTarget(String(userId));
    if (!target) return errorResponse("User not found", null);
    if (isDemoRole(target.role)) {
      return errorResponse("The demo accounts can't be changed", null);
    }
    if (!target.banned) return errorResponse("They aren't banned", null);

    await auth.api.unbanUser({
      body: { userId: target.id },
      headers: await headers(),
    });

    await safeAdminLog({
      action: "USER_UNBANNED",
      entityType: "USER",
      entityId: target.id,
      entityLabel: target.name,
    });
    refreshUser(target.id);

    return successResponse(`${target.name} can sign in again`, null);
  } catch {
    return errorResponse("Failed to lift the ban", null);
  }
}
