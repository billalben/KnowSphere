import Link from "next/link";
import { UsersIcon } from "lucide-react";

import { adminGetUsers } from "@/app/data/admin/admin-get-users";
import { EmptyState } from "@/components/general/EmptyState";
import { UserAvatar } from "@/components/general/UserAvatar";
import { ListCard, ListCards } from "@/components/list/ListCard";
import { ListPagination } from "@/components/list/ListPagination";
import { ListTable, type ListColumn } from "@/components/list/ListTable";
import { TableCell, TableRow } from "@/components/ui/table";
import { formatDate } from "@/lib/format/date";
import { readPage, readParam, type SearchParams } from "@/lib/list-params";
import type { ListView } from "@/lib/list-preferences";

import { UserBadges } from "./UserBadges";

const WIDE_ONLY = "hidden text-right md:table-cell";

const COLUMNS: ListColumn[] = [
  { label: "User" },
  { label: "Role" },
  { label: "Courses", className: WIDE_ONLY },
  { label: "Joined", className: WIDE_ONLY },
];

interface UsersListProps {
  searchParams: SearchParams;
  view: ListView;
  pageSize: number;
}

export async function UsersList({
  searchParams,
  view,
  pageSize,
}: UsersListProps) {
  const users = await adminGetUsers({
    q: readParam(searchParams, "q"),
    role: readParam(searchParams, "role"),
    status: readParam(searchParams, "status"),
    page: readPage(searchParams),
    pageSize,
  });

  if (users.total === 0) {
    return (
      <EmptyState
        icon={UsersIcon}
        title="No users found"
        description="Try another name, email or filter."
      />
    );
  }

  return (
    <div className="space-y-4">
      {view === "table" ? (
        <ListTable columns={COLUMNS}>
          {users.items.map((user) => (
            <TableRow key={user.id} className="relative">
              <TableCell className="max-w-56 sm:max-w-sm">
                <div className="flex items-center gap-3">
                  <UserAvatar name={user.name} image={user.image} />
                  <div className="min-w-0">
                    <UserLink user={user} />
                    <p className="truncate text-xs text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <UserBadges role={user.role} banned={user.banned} />
              </TableCell>
              <TableCell className={`${WIDE_ONLY} tabular-nums`}>
                {user._count.enrollment}
              </TableCell>
              <TableCell className={`${WIDE_ONLY} text-muted-foreground`}>
                {formatDate(user.createdAt)}
              </TableCell>
            </TableRow>
          ))}
        </ListTable>
      ) : (
        <ListCards>
          {users.items.map((user) => (
            <ListCard
              key={user.id}
              icon={<UserAvatar name={user.name} image={user.image} />}
              title={<UserLink user={user} />}
              subtitle={user.email}
              footer={
                <>
                  <span>
                    {user._count.enrollment}{" "}
                    {user._count.enrollment === 1 ? "course" : "courses"}
                  </span>
                  <span>Joined {formatDate(user.createdAt)}</span>
                </>
              }
            >
              <UserBadges role={user.role} banned={user.banned} />
            </ListCard>
          ))}
        </ListCards>
      )}

      <ListPagination
        page={users.page}
        pageSize={users.pageSize}
        total={users.total}
        noun={["user", "users"]}
      />
    </div>
  );
}

/** Covers its whole row or card. */
function UserLink({
  user,
}: {
  user: { id: string; name: string; email: string };
}) {
  return (
    <Link
      href={`/admin/users/${user.id}`}
      className="block truncate font-medium after:absolute after:inset-0 hover:underline"
    >
      {user.name || user.email}
    </Link>
  );
}
