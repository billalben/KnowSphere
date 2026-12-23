import { Skeleton } from "@/components/ui/skeleton";

import { ListSkeleton } from "@/components/list/ListSkeleton";

/** Shown for every admin page without a loading state of its own. */
export default function AdminLoading() {
  return (
    <>
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-9 w-full max-w-lg" />
      <ListSkeleton />
    </>
  );
}
