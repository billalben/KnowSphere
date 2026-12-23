import Link from "next/link";
import { Suspense } from "react";

import { PageHeader } from "@/components/layout/PageHeader";
import { ListSkeleton } from "@/components/list/ListSkeleton";
import { ListToolbar } from "@/components/list/ListToolbar";
import { buttonVariants } from "@/components/ui/button";
import { formatEnumLabel } from "@/lib/format/enum-label";
import { CourseStatus } from "@/lib/generated/prisma/enums";
import type { SearchParams } from "@/lib/list-params";
import { readListPreferences } from "@/lib/read-list-preferences";

import { CleanupOrphansButton } from "./_components/CleanupOrphansButton";
import { CoursesList } from "./_components/CoursesList";

export const metadata = { title: "Courses" };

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
  const [params, { view, pageSize }] = await Promise.all([
    searchParams,
    readListPreferences("admin"),
  ]);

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
      <ListToolbar
        searchLabel="Search by title"
        filters={FILTERS}
        area="admin"
        view={view}
      />
      <Suspense fallback={<ListSkeleton view={view} />}>
        <CoursesList searchParams={params} view={view} pageSize={pageSize} />
      </Suspense>
    </>
  );
}
