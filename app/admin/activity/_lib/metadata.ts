import { Prisma } from "@/lib/generated/prisma/client";

import type { tActivityItem } from "@/app/data/admin/activity-types";
import { ENTITY_HREF_PREFIX } from "@/lib/activity/activity-actions";

/** Where the thing an entry is about lives. Null when it is gone. */
export function entityHref(item: tActivityItem): string | null {
  if (!item.entityId || item.isEntityDeleted) return null;

  const prefix = ENTITY_HREF_PREFIX[item.entityType];
  if (!prefix) return null;

  if (
    item.entityType === "CHAPTER" ||
    item.entityType === "LESSON" ||
    item.entityType === "QUIZ"
  ) {
    const courseId = readMetadataString(item.metadata, "courseId");
    return courseId ? `${prefix}/${courseId}/edit` : null;
  }

  if (item.entityType === "COURSE") return `${prefix}/${item.entityId}/edit`;
  if (item.entityType === "USER") return `${prefix}/${item.entityId}`;

  // The rest have no page of their own, only a list.
  return prefix;
}

export function readMetadata(
  metadata: Prisma.JsonValue | null,
): Record<string, unknown> | null {
  if (metadata === null || metadata === undefined) return null;
  if (typeof metadata !== "object" || Array.isArray(metadata)) return null;
  return metadata as Record<string, unknown>;
}

export function readMetadataString(
  metadata: Prisma.JsonValue | null,
  key: string,
): string | null {
  const obj = readMetadata(metadata);
  if (!obj) return null;
  const value = obj[key];
  if (typeof value !== "string" || value.length === 0) return null;
  return value;
}
