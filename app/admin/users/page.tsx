import { Suspense } from "react";

import { PageHeader } from "@/components/layout/PageHeader";
import { ListSkeleton } from "@/components/list/ListSkeleton";
import { ListToolbar } from "@/components/list/ListToolbar";
import type { SearchParams } from "@/lib/list-params";
import { readListPreferences } from "@/lib/read-list-preferences";

import { UsersList } from "./_components/UsersList";

export const metadata = { title: "Users" };

const FILTERS = [
  {
    name: "role",
    label: "Filter by role",
    allLabel: "All roles",
    options: [
      { value: "user", label: "Learners" },
      { value: "admin", label: "Admins" },
    ],
  },
  {
    name: "status",
    label: "Filter by status",
    allLabel: "Any status",
    options: [
      { value: "active", label: "Active" },
      { value: "banned", label: "Banned" },
    ],
  },
];

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const [params, { view, pageSize }] = await Promise.all([
    searchParams,
    readListPreferences("admin"),
  ]);

  return (
    <>
      <PageHeader title="Users" />
      <ListToolbar
        searchLabel="Search by name or email"
        filters={FILTERS}
        area="admin"
        view={view}
      />
      <Suspense fallback={<ListSkeleton view={view} />}>
        <UsersList searchParams={params} view={view} pageSize={pageSize} />
      </Suspense>
    </>
  );
}
