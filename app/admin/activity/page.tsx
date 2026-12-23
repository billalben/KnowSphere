import Link from "next/link";
import { Suspense } from "react";
import { DownloadIcon, XIcon } from "lucide-react";

import { adminGetActivityFilterOptions } from "@/app/data/admin/admin-get-activities";
import { PageHeader } from "@/components/layout/PageHeader";
import { ListSkeleton } from "@/components/list/ListSkeleton";
import { ListToolbar } from "@/components/list/ListToolbar";
import { Button } from "@/components/ui/button";
import {
  ACTIVITY_PRESENTATION,
  ENTITY_PRESENTATION,
} from "@/lib/activity/activity-actions";
import { readPage, readParam, type SearchParams } from "@/lib/list-params";
import { readListPreferences } from "@/lib/read-list-preferences";

import { ActivityList } from "./_components/ActivityList";
import {
  parseActionParam,
  parseDateParam,
  parseEntityIdParam,
  parseEntityParam,
} from "./_lib/filters";

export const metadata = { title: "Activity" };

export default async function ActivityPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const [params, { view, pageSize }, options] = await Promise.all([
    searchParams,
    readListPreferences("admin"),
    adminGetActivityFilterOptions(),
  ]);

  const entityType = parseEntityParam(readParam(params, "entityType"));
  const query = {
    actorId: readParam(params, "actorId") || null,
    action: parseActionParam(readParam(params, "action")),
    entityType,
    // Only means something together with its type.
    entityId: entityType && parseEntityIdParam(readParam(params, "entityId")),
    from: parseDateParam(readParam(params, "from")),
    to: parseDateParam(readParam(params, "to")),
  };

  // The file holds what the filters show.
  const exportParams = new URLSearchParams(
    Object.entries(query).flatMap(([key, value]) =>
      value
        ? [[key, value instanceof Date ? String(value.getTime()) : value]]
        : [],
    ),
  );

  return (
    <>
      <PageHeader
        title="Activity"
        actions={
          options.canExport ? (
            <Button
              variant="outline"
              nativeButton={false}
              render={
                <a href={`/api/admin/activity/export?${exportParams}`} />
              }
            >
              <DownloadIcon />
              Export CSV
            </Button>
          ) : null
        }
      />

      <ListToolbar
        area="admin"
        view={view}
        dependentParam="entityId"
        filters={[
          {
            name: "actorId",
            label: "Filter by admin",
            allLabel: "All admins",
            options: options.actors.map(({ id, name }) => ({
              value: id,
              label: name,
            })),
          },
          {
            name: "action",
            label: "Filter by action",
            allLabel: "All actions",
            options: options.actions.map((action) => ({
              value: action,
              label: ACTIVITY_PRESENTATION[action].label,
            })),
          },
          {
            name: "entityType",
            label: "Filter by type",
            allLabel: "All types",
            options: options.entityTypes.map((type) => ({
              value: type,
              label: ENTITY_PRESENTATION[type].label,
            })),
          },
        ]}
      />

      {query.entityType && query.entityId ? (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          Showing the history of one{" "}
          {ENTITY_PRESENTATION[query.entityType].label.toLowerCase()}.
          <Button
            variant="ghost"
            size="sm"
            nativeButton={false}
            render={<Link href="/admin/activity" />}
          >
            <XIcon />
            Show all activity
          </Button>
        </p>
      ) : null}

      <Suspense fallback={<ListSkeleton view={view} />}>
        <ActivityList
          query={query}
          isFiltered={Object.values(query).some(Boolean)}
          page={readPage(params)}
          view={view}
          pageSize={pageSize}
        />
      </Suspense>
    </>
  );
}
