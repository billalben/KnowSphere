import { Suspense } from "react";

import { PageHeader } from "@/components/layout/PageHeader";
import { ListSkeleton } from "@/components/list/ListSkeleton";
import { ListToolbar } from "@/components/list/ListToolbar";
import type { SearchParams } from "@/lib/list-params";
import { readListPreferences } from "@/lib/read-list-preferences";

import { ReviewsList } from "./_components/ReviewsList";

export const metadata = { title: "Reviews" };

const FILTERS = [
  {
    name: "rating",
    label: "Filter by rating",
    allLabel: "Any rating",
    options: [5, 4, 3, 2, 1].map((rating) => ({
      value: String(rating),
      label: rating === 1 ? "1 star" : `${rating} stars`,
    })),
  },
];

export default async function ReviewsPage({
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
      <PageHeader title="Reviews" />
      <ListToolbar
        searchLabel="Search text, course or learner"
        filters={FILTERS}
        area="admin"
        view={view}
      />
      <Suspense fallback={<ListSkeleton view={view} />}>
        <ReviewsList searchParams={params} view={view} pageSize={pageSize} />
      </Suspense>
    </>
  );
}
