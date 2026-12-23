import { Suspense } from "react";

import { PageHeader } from "@/components/layout/PageHeader";
import { ListSkeleton } from "@/components/list/ListSkeleton";
import { ViewSwitch } from "@/components/list/ViewSwitch";
import { readPage, type SearchParams } from "@/lib/list-params";
import { readListPreferences } from "@/lib/read-list-preferences";

import { WishlistList } from "./_components/WishlistList";

export const metadata = {
  title: "Wishlist",
  description: "Courses you've saved for later.",
};

export default async function WishlistPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const [params, { view, pageSize }] = await Promise.all([
    searchParams,
    readListPreferences("learner"),
  ]);

  return (
    <div className="flex flex-1 flex-col gap-2">
      <PageHeader
        title="Wishlist"
        description="Courses you've saved to revisit later."
        actions={<ViewSwitch area="learner" view={view} />}
      />
      <Suspense fallback={<ListSkeleton view={view} />}>
        <WishlistList page={readPage(params)} view={view} pageSize={pageSize} />
      </Suspense>
    </div>
  );
}
