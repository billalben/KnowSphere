import { Skeleton } from "@/components/ui/skeleton";

import { CertificatesListSkeleton } from "./_components/CertificatesListSkeleton";

export default function CertificatesLoading() {
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <CertificatesListSkeleton />
    </div>
  );
}
