import { Skeleton } from "@/components/ui/skeleton";

import { CoursesExplorerSkeleton } from "./_components/CoursesExplorerSkeleton";

export default function CoursesLoading() {
  return (
    <div className="space-y-8 pt-24 pb-12 md:pt-28 md:pb-16">
      <div className="space-y-2">
        <Skeleton className="h-9 w-40 md:h-10" />
        <Skeleton className="h-6 w-full max-w-lg" />
      </div>
      <CoursesExplorerSkeleton />
    </div>
  );
}
