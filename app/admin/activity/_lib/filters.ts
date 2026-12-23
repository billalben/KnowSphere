import type {
  ActivityAction,
  ActivityEntityType,
} from "@/lib/generated/prisma/client";

export const ACTIVITY_ACTIONS = [
  "all",
  "COURSE_CREATED",
  "COURSE_UPDATED",
  "COURSE_STATUS_CHANGED",
  "COURSE_DELETED",
  "CHAPTER_CREATED",
  "CHAPTER_UPDATED",
  "CHAPTER_DELETED",
  "LESSON_CREATED",
  "LESSON_UPDATED",
  "LESSON_DELETED",
  "QUIZ_CREATED",
  "QUIZ_UPDATED",
  "REVIEW_DELETED",
  "CONTACT_MESSAGE_DELETED",
  "CATEGORY_CREATED",
  "CATEGORY_UPDATED",
  "CATEGORY_DELETED",
  "USER_ROLE_CHANGED",
  "USER_BANNED",
  "USER_UNBANNED",
] as const;

export const ENTITY_TYPES = [
  "all",
  "COURSE",
  "CHAPTER",
  "LESSON",
  "QUIZ",
  "REVIEW",
  "CONTACT_MESSAGE",
  "CATEGORY",
  "USER",
] as const;

export function parseActionParam(
  value: string | undefined,
): ActivityAction | null {
  if (!value || value === "all") return null;
  return (ACTIVITY_ACTIONS as readonly string[]).includes(value)
    ? (value as ActivityAction)
    : null;
}

export function parseEntityParam(
  value: string | undefined,
): ActivityEntityType | null {
  if (!value || value === "all") return null;
  return (ENTITY_TYPES as readonly string[]).includes(value)
    ? (value as ActivityEntityType)
    : null;
}

export function parseEntityIdParam(value: string | undefined): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  return trimmed.length === 0 ? null : trimmed;
}

/** Dates travel as milliseconds. */
export function parseDateParam(value: string | null | undefined): Date | null {
  const time = Number(value);
  return Number.isFinite(time) && time > 0 ? new Date(time) : null;
}
