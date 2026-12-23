import Link from "next/link";
import { UsersIcon } from "lucide-react";

import { adminGetUsers } from "@/app/data/admin/admin-get-users";
import { EmptyState } from "@/components/general/EmptyState";
import { UserAvatar } from "@/components/general/UserAvatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate } from "@/lib/format/date";
import { readPage, readParam, type SearchParams } from "@/lib/list-params";

import { ListPagination } from "../../_components/ListPagination";
import { UserBadges } from "./UserBadges";

export async function UsersTable({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const users = await adminGetUsers({
    q: readParam(searchParams, "q"),
    role: readParam(searchParams, "role"),
    status: readParam(searchParams, "status"),
    page: readPage(searchParams),
  });

  return (
    <div className="space-y-3">
      {users.items.length === 0 ? (
        <EmptyState
          icon={UsersIcon}
          title="No users found"
          description="Try another name, email or filter."
        />
      ) : (
        <div className="overflow-hidden rounded-xl border">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead className="px-4">User</TableHead>
                <TableHead>Role</TableHead>
                <TableHead className="hidden text-right md:table-cell">
                  Courses
                </TableHead>
                <TableHead className="hidden px-4 text-right md:table-cell">
                  Joined
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.items.map((user) => (
                <TableRow key={user.id} className="relative">
                  <TableCell className="max-w-56 px-4 sm:max-w-sm">
                    <div className="flex items-center gap-3">
                      <UserAvatar name={user.name} image={user.image} />
                      <div className="min-w-0">
                        <Link
                          href={`/admin/users/${user.id}`}
                          className="block truncate font-medium after:absolute after:inset-0 hover:underline"
                        >
                          {user.name || user.email}
                        </Link>
                        <p className="truncate text-xs text-muted-foreground">
                          {user.email}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <UserBadges role={user.role} banned={user.banned} />
                  </TableCell>
                  <TableCell className="hidden text-right tabular-nums md:table-cell">
                    {user._count.enrollment}
                  </TableCell>
                  <TableCell className="hidden px-4 text-right text-muted-foreground md:table-cell">
                    {formatDate(user.createdAt)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <ListPagination
        basePath="/admin/users"
        searchParams={searchParams}
        page={users.page}
        pageSize={users.pageSize}
        total={users.total}
        noun={["user", "users"]}
      />
    </div>
  );
}
