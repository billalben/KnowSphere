import { Suspense } from "react";

import { PageHeader } from "@/components/layout/PageHeader";
import { ListSkeleton } from "@/components/list/ListSkeleton";
import { ViewSwitch } from "@/components/list/ViewSwitch";
import { readPage, type SearchParams } from "@/lib/list-params";
import { readListPreferences } from "@/lib/read-list-preferences";

import { CertificatesList } from "./_components/CertificatesList";

export const metadata = {
  title: "My Certificates",
  description: "Certificates you have earned by completing courses.",
};

export default async function MyCertificatesPage({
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
        title="My Certificates"
        description="Share your certificates with anyone using the public link."
        actions={<ViewSwitch area="learner" view={view} />}
      />
      <Suspense fallback={<ListSkeleton view={view} />}>
        <CertificatesList
          page={readPage(params)}
          view={view}
          pageSize={pageSize}
        />
      </Suspense>
    </div>
  );
}
