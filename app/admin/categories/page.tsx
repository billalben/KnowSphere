import { Suspense } from "react";
import { PlusIcon } from "lucide-react";

import { requireAdminView } from "@/app/data/admin/require-admin";
import { PageHeader } from "@/components/layout/PageHeader";
import { ListSkeleton } from "@/components/list/ListSkeleton";
import { ListToolbar } from "@/components/list/ListToolbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MAX_CATEGORIES } from "@/lib/constants/categories";
import type { SearchParams } from "@/lib/list-params";
import prisma from "@/lib/prisma";
import { readListPreferences } from "@/lib/read-list-preferences";

import { CategoriesList } from "./_components/CategoriesList";
import { CategoryDialog } from "./_components/CategoryDialog";

export const metadata = { title: "Categories" };

export default async function CategoriesPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  await requireAdminView();
  const [params, { view, pageSize }, count] = await Promise.all([
    searchParams,
    readListPreferences("admin"),
    prisma.category.count(),
  ]);

  return (
    <>
      <PageHeader
        title={
          <span className="flex items-center gap-3">
            Categories
            <Badge variant="outline" className="tabular-nums">
              {count} / {MAX_CATEGORIES}
            </Badge>
          </span>
        }
        actions={
          <CategoryDialog
            trigger={
              <Button disabled={count >= MAX_CATEGORIES}>
                <PlusIcon />
                New category
              </Button>
            }
          />
        }
      />
      {count >= MAX_CATEGORIES ? (
        <p className="text-sm text-muted-foreground">
          You&apos;ve reached the limit. Delete a category to add another.
        </p>
      ) : null}
      <ListToolbar searchLabel="Search by name" area="admin" view={view} />
      <Suspense fallback={<ListSkeleton view={view} />}>
        <CategoriesList searchParams={params} view={view} pageSize={pageSize} />
      </Suspense>
    </>
  );
}
