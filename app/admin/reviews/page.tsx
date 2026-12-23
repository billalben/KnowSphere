import { Suspense } from "react";

import { PageHeader } from "@/components/layout/PageHeader";
import type { SearchParams } from "@/lib/list-params";

import { ListToolbar } from "../_components/ListToolbar";
import { TableSkeleton } from "../_components/TableSkeleton";
import { ReviewsTable } from "./_components/ReviewsTable";

export const metadata = { title: "Reviews | KnowSphere Admin" };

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
  const params = await searchParams;

  return (
    <>
      <PageHeader title="Reviews" />
      <ListToolbar
        searchLabel="Search text, course or learner"
        filters={FILTERS}
      />
      <Suspense fallback={<TableSkeleton />}>
        <ReviewsTable searchParams={params} />
      </Suspense>
    </>
  );
}
