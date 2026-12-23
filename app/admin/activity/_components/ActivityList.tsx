import { HistoryIcon } from "lucide-react";

import {
  adminGetActivities,
  type ActivityQuery,
} from "@/app/data/admin/admin-get-activities";
import { EmptyState } from "@/components/general/EmptyState";
import { UserAvatar } from "@/components/general/UserAvatar";
import { ListCard, ListCards } from "@/components/list/ListCard";
import { ListPagination } from "@/components/list/ListPagination";
import { ListTable, type ListColumn } from "@/components/list/ListTable";
import { TableCell, TableRow } from "@/components/ui/table";
import type { ListView } from "@/lib/list-preferences";

import {
  ActivityBadge,
  ActivityChanges,
  ActivityEntity,
  ActivityMenu,
} from "./ActivityParts";
import { ActivityTime } from "./ActivityTime";

const FROM_MD = "hidden md:table-cell";

const COLUMNS: ListColumn[] = [
  { label: "Activity" },
  { label: "Admin", className: FROM_MD },
  { label: "When", className: `${FROM_MD} text-right` },
  { label: "Actions", className: "w-12", isLabelHidden: true },
];

const UNKNOWN_ACTOR = "Unknown admin";

interface ActivityListProps {
  query: ActivityQuery;
  isFiltered: boolean;
  page: number;
  view: ListView;
  pageSize: number;
}

export async function ActivityList({
  query,
  isFiltered,
  page,
  view,
  pageSize,
}: ActivityListProps) {
  const activities = await adminGetActivities(query, { page, pageSize });

  if (activities.total === 0) {
    return (
      <EmptyState
        fill={!isFiltered}
        icon={HistoryIcon}
        title={isFiltered ? "No activity found" : "No activity yet"}
        description={
          isFiltered
            ? "Try other filters."
            : "When admins perform actions, they will appear here."
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      {view === "table" ? (
        <ListTable columns={COLUMNS}>
          {activities.items.map((activity) => (
            <TableRow key={activity.id}>
              <TableCell className="space-y-2 py-3 whitespace-normal">
                <div className="flex flex-wrap items-center gap-2">
                  <ActivityBadge activity={activity} />
                  <ActivityEntity activity={activity} />
                </div>
                <ActivityChanges activity={activity} />
                <p className="text-xs text-muted-foreground md:hidden">
                  {activity.actorName ?? UNKNOWN_ACTOR},{" "}
                  <ActivityTime date={activity.createdAt} />
                </p>
              </TableCell>
              <TableCell className={`${FROM_MD} py-3 align-top`}>
                <div className="flex items-center gap-2">
                  <UserAvatar
                    name={activity.actorName ?? ""}
                    image={activity.actorImage}
                  />
                  {activity.actorName ?? UNKNOWN_ACTOR}
                </div>
              </TableCell>
              <TableCell
                className={`${FROM_MD} py-3 text-right align-top text-muted-foreground`}
              >
                <ActivityTime date={activity.createdAt} />
              </TableCell>
              <TableCell className="text-right align-top">
                <ActivityMenu activity={activity} />
              </TableCell>
            </TableRow>
          ))}
        </ListTable>
      ) : (
        <ListCards>
          {activities.items.map((activity) => (
            <ListCard
              key={activity.id}
              title={<ActivityEntity activity={activity} />}
              menu={<ActivityMenu activity={activity} />}
              footer={
                <>
                  <span>{activity.actorName ?? UNKNOWN_ACTOR}</span>
                  <ActivityTime date={activity.createdAt} />
                </>
              }
            >
              <ActivityBadge activity={activity} />
              <ActivityChanges activity={activity} />
            </ListCard>
          ))}
        </ListCards>
      )}

      <ListPagination
        page={activities.page}
        pageSize={activities.pageSize}
        total={activities.total}
        noun={["entry", "entries"]}
      />
    </div>
  );
}
