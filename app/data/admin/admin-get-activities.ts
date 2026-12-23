import "server-only";

import { Prisma, type ActivityAction, type ActivityEntityType } from "@/lib/generated/prisma/client";
import { findPage, type PaginationInput } from "@/lib/pagination";
import prisma from "@/lib/prisma";

import type { tActivityFilterOptions, tActivityItem } from "./activity-types";
import { requireAdminView } from "./require-admin";

export type ActivityQuery = {
  actorId?: string | null;
  action?: ActivityAction | null;
  entityType?: ActivityEntityType | null;
  entityId?: string | null;
  from?: Date | null;
  to?: Date | null;
};

type EntityIdFetcher = (
  ids: string[],
) => Promise<{ id: string }[]>;

const ENTITY_TABLE_FETCHERS: Record<ActivityEntityType, EntityIdFetcher> = {
  COURSE: (ids) =>
    prisma.course.findMany({
      where: { id: { in: ids } },
      select: { id: true },
    }),
  CHAPTER: (ids) =>
    prisma.courseChapter.findMany({
      where: { id: { in: ids } },
      select: { id: true },
    }),
  LESSON: (ids) =>
    prisma.lesson.findMany({
      where: { id: { in: ids } },
      select: { id: true },
    }),
  QUIZ: (ids) =>
    prisma.quiz.findMany({
      where: { id: { in: ids } },
      select: { id: true },
    }),
  REVIEW: (ids) =>
    prisma.courseReview.findMany({
      where: { id: { in: ids } },
      select: { id: true },
    }),
  CONTACT_MESSAGE: (ids) =>
    prisma.contactMessage.findMany({
      where: { id: { in: ids } },
      select: { id: true },
    }),
  CATEGORY: (ids) =>
    prisma.category.findMany({
      where: { id: { in: ids } },
      select: { id: true },
    }),
  USER: (ids) =>
    prisma.user.findMany({
      where: { id: { in: ids } },
      select: { id: true },
    }),
};

/** These entries carry the names of real people. */
const VISIBLE_TO_DEMO: Prisma.ActivityWhereInput = {
  entityType: { notIn: ["USER", "CONTACT_MESSAGE"] },
};
const HIDDEN_ACTOR = "Admin";

const ACTIVITY_SELECT = {
  id: true,
  createdAt: true,
  actorType: true,
  actorId: true,
  actorNameSnapshot: true,
  action: true,
  entityType: true,
  entityId: true,
  entityLabel: true,
  metadata: true,
  actor: { select: { name: true, image: true } },
} satisfies Prisma.ActivitySelect;

const NEWEST_FIRST = [
  { createdAt: "desc" },
  { id: "asc" },
] satisfies Prisma.ActivityOrderByWithRelationInput[];

type ActivityRecord = Prisma.ActivityGetPayload<{
  select: typeof ACTIVITY_SELECT;
}>;

function buildWhere(
  query: ActivityQuery,
  isDemo: boolean,
): Prisma.ActivityWhereInput {
  return {
    AND: isDemo ? VISIBLE_TO_DEMO : undefined,
    actorId: query.actorId || undefined,
    action: query.action || undefined,
    entityType: query.entityType || undefined,
    entityId: query.entityId || undefined,
    createdAt: {
      ...(query.from ? { gte: query.from } : {}),
      ...(query.to ? { lte: query.to } : {}),
    },
  };
}

/** Ids of the things these records are about that still exist. */
async function findExistingEntityIds(
  records: ActivityRecord[],
): Promise<Set<string>> {
  const idsByType = new Map<ActivityEntityType, Set<string>>();
  for (const { entityType, entityId } of records) {
    if (!entityId) continue;
    const ids = idsByType.get(entityType) ?? new Set();
    idsByType.set(entityType, ids.add(entityId));
  }

  const found = await Promise.all(
    Array.from(idsByType, ([type, ids]) =>
      ENTITY_TABLE_FETCHERS[type](Array.from(ids)),
    ),
  );
  return new Set(found.flat().map(({ id }) => id));
}

async function toItems(
  records: ActivityRecord[],
  isDemo: boolean,
): Promise<tActivityItem[]> {
  const existing = await findExistingEntityIds(records);

  return records.map(({ actor, actorNameSnapshot, ...record }) => ({
    ...record,
    actorName:
      isDemo && record.actorType === "ADMIN"
        ? HIDDEN_ACTOR
        : (actor?.name ?? actorNameSnapshot),
    actorImage: isDemo ? null : (actor?.image ?? null),
    isEntityDeleted: !!record.entityId && !existing.has(record.entityId),
  }));
}

export async function adminGetActivities(
  query: ActivityQuery,
  pagination: PaginationInput,
) {
  const { isDemo } = await requireAdminView();
  const where = buildWhere(query, isDemo);

  const page = await findPage(
    pagination,
    () => prisma.activity.count({ where }),
    (range) =>
      prisma.activity.findMany({
        where,
        orderBy: NEWEST_FIRST,
        ...range,
        select: ACTIVITY_SELECT,
      }),
  );

  return { ...page, items: await toItems(page.items, isDemo) };
}

/** The newest `limit` entries at once, for the CSV file. */
export async function adminExportActivities(
  query: ActivityQuery,
  limit: number,
) {
  const { isDemo } = await requireAdminView();

  return toItems(
    await prisma.activity.findMany({
      where: buildWhere(query, isDemo),
      orderBy: NEWEST_FIRST,
      take: limit,
      select: ACTIVITY_SELECT,
    }),
    isDemo,
  );
}

export async function adminGetActivityFilterOptions(): Promise<tActivityFilterOptions> {
  const { isDemo } = await requireAdminView();

  const [actions, entityTypes, actors] = await Promise.all([
    prisma.activity.findMany({
      where: isDemo ? VISIBLE_TO_DEMO : undefined,
      distinct: ["action"],
      select: { action: true },
      orderBy: { action: "asc" },
    }),
    prisma.activity.findMany({
      where: isDemo ? VISIBLE_TO_DEMO : undefined,
      distinct: ["entityType"],
      select: { entityType: true },
      orderBy: { entityType: "asc" },
    }),
    prisma.user.findMany({
      where: { activities: { some: {} } },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  return {
    actions: actions.map((a) => a.action),
    canExport: !isDemo,
    entityTypes: entityTypes.map((e) => e.entityType),
    actors: isDemo
      ? actors.map(({ id }) => ({ id, name: HIDDEN_ACTOR }))
      : actors,
  };
}