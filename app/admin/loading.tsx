import { Skeleton } from "@/components/ui/skeleton";

import { TableSkeleton } from "./_components/TableSkeleton";

/** Shown for every admin page without a loading state of its own. */
export default function AdminLoading() {
  return (
    <>
      <Skeleton className="h-8 w-48" />
      <TableSkeleton />
    </>
  );
}
