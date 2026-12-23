import type {
  ActivityAction,
  ActivityEntityType,
} from "@/lib/generated/prisma/client";
import type { Prisma } from "@/lib/generated/prisma/client";

/**
 * Client-safe activity types and helpers.
 *
 * Keep this file free of any side-effects (no `import "server-only"`,
 * no Prisma client imports) so client components can import from it.
 * Anything server-only belongs in `admin-get-activities.ts`.
 */

export type tActivityItem = {
  id: string;
  createdAt: Date;
  actorType: "ADMIN" | "SYSTEM";
  actorId: string | null;
  actorName: string | null;
  actorImage: string | null;
  action: ActivityAction;
  entityType: ActivityEntityType;
  entityId: string | null;
  entityLabel: string | null;
  metadata: Prisma.JsonValue | null;
  /** The thing it is about no longer exists. */
  isEntityDeleted: boolean;
};

export type tActivityActorOption = {
  id: string;
  name: string;
};

export type tActivityFilterOptions = {
  /** The export has names in it, so the demo admin can't have it. */
  canExport: boolean;
  actions: ActivityAction[];
  entityTypes: ActivityEntityType[];
  actors: tActivityActorOption[];
};
