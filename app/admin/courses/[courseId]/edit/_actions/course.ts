"use server";

import prisma from "@/lib/prisma";
import { Prisma } from "@/lib/generated/prisma/client";
import { errorResponse, successResponse } from "@/lib/responses";
import { type CourseSchemaType, courseSchema } from "@/lib/zod-schemas";
import { deriveCourseSlug } from "@/lib/format/slug";
import { z } from "zod";
import { requireAdmin } from "@/app/data/admin/require-admin";
import { createActionGuard } from "@/lib/action-guard";
import { safeAdminLog } from "@/lib/activity/admin-log";
import {
  syncCourseProduct,
  type SyncCourseProductResult,
} from "@/lib/stripe/course-product";
import {
  buildCourseFieldChanges,
  snapshotCourse,
} from "@/lib/activity/snapshots/course";
import { deleteObject } from "@/lib/s3/discard-upload";
import {
  CATEGORY_LIMIT_EXCEEDED,
  resolveCategories,
} from "@/app/data/course/resolve-categories";

const isBlocked = createActionGuard({ max: 5, blockBots: true });

export async function updateCourse(courseId: string, values: CourseSchemaType) {
  const session = await requireAdmin();

  try {
    if (await isBlocked(session.user.id)) {
      return errorResponse("Too many requests", null);
    }

    const validatedData = courseSchema.safeParse({
      ...values,
      slug: deriveCourseSlug(values.slug, values.title),
    });

    if (!validatedData.success) {
      return errorResponse("Invalid data", z.treeifyError(validatedData.error));
    }

    const { categories: categoryNames, ...courseFields } = validatedData.data;

    const slugTaken = await prisma.course.findFirst({
      where: { slug: courseFields.slug, NOT: { id: courseId } },
      select: { id: true },
    });
    if (slugTaken) {
      return errorResponse(
        `The slug "${courseFields.slug}" is already in use. Please choose another.`,
        null,
      );
    }

    const before = await prisma.course.findUnique({
      where: { id: courseId },
      select: {
        id: true,
        title: true,
        slug: true,
        description: true,
        smallDesc: true,
        priceCents: true,
        duration: true,
        level: true,
        status: true,
        fileKey: true,
        stripePriceId: true,
        categories: { select: { name: true }, orderBy: { name: "asc" } },
      },
    });

    if (!before) {
      return errorResponse("Course not found", null);
    }

    const stripeDescription = courseFields.smallDesc.trim();

    // Prices are immutable in Stripe, so only touch the product when an
    // editable, checkout-visible field actually changed.
    let stripeSync: SyncCourseProductResult | null = null;
    if (
      before.title !== courseFields.title ||
      before.smallDesc.trim() !== stripeDescription ||
      before.priceCents !== courseFields.priceCents
    ) {
      stripeSync = await syncCourseProduct({
        currentPriceId: before.stripePriceId,
        title: courseFields.title,
        description: stripeDescription || undefined,
        priceCents: courseFields.priceCents,
      });
    }

    let course;
    let resolvedCategoryNames: string[] = [];
    try {
      course = await prisma.$transaction(async (tx) => {
        const categories = await resolveCategories(categoryNames, tx);
        resolvedCategoryNames = categories.map((c) => c.name);

        const updated = await tx.course.update({
          where: { id: courseId },
          data: {
            ...courseFields,
            ...(stripeSync ? { stripePriceId: stripeSync.priceId } : {}),
            categories: {
              set: categories.map((c) => ({ id: c.id })),
            },
          },
        });

        if (courseFields.fileKey) {
          await tx.pendingUpload
            .delete({ where: { key: courseFields.fileKey } })
            .catch(() => {});
        }

        return updated;
      });
    } catch (err) {
      // The DB write is the source of truth; roll Stripe back to the old price
      // if it failed so Checkout can't charge the new amount.
      if (stripeSync) {
        await stripeSync.revert();
      }
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === "P2002"
      ) {
        return errorResponse(
          "That slug is already in use. Please choose another.",
          null,
        );
      }
      if (err instanceof CATEGORY_LIMIT_EXCEEDED) {
        return errorResponse(err.message, null);
      }
      throw err;
    }

    // If the thumbnail was replaced or removed, delete the previous object
    // from Tigris (best-effort) so it doesn't leak.
    if (before.fileKey && before.fileKey !== course.fileKey) {
      await deleteObject(before.fileKey);
      await prisma.pendingUpload
        .delete({ where: { key: before.fileKey } })
        .catch(() => {});
    }

    if (before) {
      const beforeSnapshot = snapshotCourse({
        ...before,
        categories: before.categories,
      });
      const afterSnapshot = snapshotCourse({
        ...course,
        categories: resolvedCategoryNames.map((name) => ({ name })),
      });

      const statusChanged = beforeSnapshot.status !== afterSnapshot.status;
      const changedFields = buildCourseFieldChanges(beforeSnapshot, afterSnapshot);

      if (statusChanged) {
        await safeAdminLog({
          action: "COURSE_STATUS_CHANGED",
          entityType: "COURSE",
          entityId: course.id,
          entityLabel: course.title,
          metadata: {
            from: beforeSnapshot.status,
            to: afterSnapshot.status,
            ...(Object.keys(changedFields).length > 0
              ? { fields: changedFields }
              : {}),
          },
        });
      } else if (Object.keys(changedFields).length > 0) {
        await safeAdminLog({
          action: "COURSE_UPDATED",
          entityType: "COURSE",
          entityId: course.id,
          entityLabel: course.title,
          metadata: { fields: changedFields },
        });
      }
    }

    return successResponse("Course updated successfully", course);
  } catch (error) {
    console.error("Failed to update course:", error);
    return errorResponse("Failed to update course", null);
  }
}
