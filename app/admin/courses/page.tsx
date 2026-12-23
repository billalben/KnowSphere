import Link from "next/link";
import { Suspense } from "react";

import { PageHeader } from "@/components/layout/PageHeader";
import { buttonVariants } from "@/components/ui/button";
import { formatEnumLabel } from "@/lib/format/enum-label";
import { CourseStatus } from "@/lib/generated/prisma/enums";
import type { SearchParams } from "@/lib/list-params";

import { ListToolbar } from "../_components/ListToolbar";
import { TableSkeleton } from "../_components/TableSkeleton";
import { CleanupOrphansButton } from "./_components/CleanupOrphansButton";
import { CoursesTable } from "./_components/CoursesTable";

export const metadata = { title: "Courses | KnowSphere Admin" };

const FILTERS = [
  {
    name: "status",
    label: "Filter by status",
    allLabel: "Any status",
    options: Object.values(CourseStatus).map((status) => ({
      value: status,
      label: formatEnumLabel(status),
    })),
  },
];

export default async function CoursesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;

  return (
    <>
      <PageHeader
        title="Courses"
        actions={
          <>
            <CleanupOrphansButton />
            <Link href="/admin/courses/new" className={buttonVariants()}>
              New course
            </Link>
          </>
        }
      />
      <ListToolbar searchLabel="Search by title" filters={FILTERS} />
      <Suspense fallback={<TableSkeleton />}>
        <CoursesTable searchParams={params} />
      </Suspense>
    </>
  );
}
