import { ListSkeleton } from "@/components/list/ListSkeleton";
import { Skeleton } from "@/components/ui/skeleton";

export default function WishlistLoading() {
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-4 w-64" />
      </div>
      <ListSkeleton view="cards" />
    </div>
  );
}
