import { Suspense } from "react";

import { PageHeader } from "@/components/layout/PageHeader";
import type { SearchParams } from "@/lib/list-params";

import { ListToolbar } from "../_components/ListToolbar";
import { TableSkeleton } from "../_components/TableSkeleton";
import { UsersTable } from "./_components/UsersTable";

export const metadata = { title: "Users | KnowSphere Admin" };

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
  const params = await searchParams;

  return (
    <>
      <PageHeader title="Users" />
      <ListToolbar searchLabel="Search by name or email" filters={FILTERS} />
      <Suspense fallback={<TableSkeleton />}>
        <UsersTable searchParams={params} />
      </Suspense>
    </>
  );
}
