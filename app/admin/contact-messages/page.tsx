import { Suspense } from "react";

import { PageHeader } from "@/components/layout/PageHeader";
import { ListSkeleton } from "@/components/list/ListSkeleton";
import { ListToolbar } from "@/components/list/ListToolbar";
import type { SearchParams } from "@/lib/list-params";
import { readListPreferences } from "@/lib/read-list-preferences";

import { ContactMessagesList } from "./_components/ContactMessagesList";

export const metadata = { title: "Messages" };

export default async function ContactMessagesPage({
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
      <PageHeader title="Messages" />
      <ListToolbar
        searchLabel="Search name, email or text"
        area="admin"
        view={view}
      />
      <Suspense fallback={<ListSkeleton view={view} />}>
        <ContactMessagesList
          searchParams={params}
          view={view}
          pageSize={pageSize}
        />
      </Suspense>
    </>
  );
}
