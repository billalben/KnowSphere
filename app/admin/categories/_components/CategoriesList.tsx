import { TagIcon } from "lucide-react";

import {
  adminGetCategories,
  type tAdminCategory,
} from "@/app/data/admin/admin-get-categories";
import { EmptyState } from "@/components/general/EmptyState";
import { ListCard, ListCards } from "@/components/list/ListCard";
import { ListPagination } from "@/components/list/ListPagination";
import { ListTable, type ListColumn } from "@/components/list/ListTable";
import { TableCell, TableRow } from "@/components/ui/table";
import { formatDate } from "@/lib/format/date";
import { readPage, readParam, type SearchParams } from "@/lib/list-params";
import type { ListView } from "@/lib/list-preferences";

import { CategoryRowActions } from "./CategoryRowActions";

const FROM_SM = "hidden text-right sm:table-cell";

const COLUMNS: ListColumn[] = [
  { label: "Category" },
  { label: "Courses", className: "text-right" },
  { label: "Updated", className: FROM_SM },
  { label: "Actions", className: "w-12", isLabelHidden: true },
];

interface CategoriesListProps {
  searchParams: SearchParams;
  view: ListView;
  pageSize: number;
}

export async function CategoriesList({
  searchParams,
  view,
  pageSize,
}: CategoriesListProps) {
  const q = readParam(searchParams, "q");
  const categories = await adminGetCategories({
    q,
    page: readPage(searchParams),
    pageSize,
  });

  if (categories.total === 0) {
    return (
      <EmptyState
        fill={!q}
        icon={TagIcon}
        title={q ? "No categories found" : "No categories yet"}
        description={
          q
            ? "Try another name."
            : "Create your first category to start organising courses."
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      {view === "table" ? (
        <ListTable columns={COLUMNS}>
          {categories.items.map((category) => (
            <TableRow key={category.id}>
              <TableCell className="max-w-48 sm:max-w-sm">
                <div className="flex items-center gap-3">
                  <CategoryIcon />
                  <div className="min-w-0">
                    <p className="truncate font-medium">{category.name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {category.slug}
                    </p>
                  </div>
                </div>
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {category._count.courses}
              </TableCell>
              <TableCell className={`${FROM_SM} text-muted-foreground`}>
                {formatDate(category.updatedAt)}
              </TableCell>
              <TableCell className="text-right">
                <CategoryRowActions category={category} />
              </TableCell>
            </TableRow>
          ))}
        </ListTable>
      ) : (
        <ListCards>
          {categories.items.map((category) => (
            <ListCard
              key={category.id}
              icon={<CategoryIcon />}
              title={category.name}
              subtitle={category.slug}
              menu={<CategoryRowActions category={category} />}
              footer={
                <>
                  <span>{coursesLabel(category)}</span>
                  <span>Updated {formatDate(category.updatedAt)}</span>
                </>
              }
            />
          ))}
        </ListCards>
      )}

      <ListPagination
        page={categories.page}
        pageSize={categories.pageSize}
        total={categories.total}
        noun={["category", "categories"]}
      />
    </div>
  );
}

function CategoryIcon() {
  return (
    <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
      <TagIcon className="size-4" />
    </span>
  );
}

function coursesLabel({ _count }: tAdminCategory) {
  return `${_count.courses} ${_count.courses === 1 ? "course" : "courses"}`;
}
