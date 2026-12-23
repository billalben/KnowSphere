"use client";

import Link from "next/link";
import { useState } from "react";

import { ConfirmDeleteDialog } from "@/components/general/ConfirmDeleteDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontalIcon, PencilIcon, TagIcon, Trash2Icon } from "lucide-react";
import { cn } from "@/lib/utils";

import type { tAdminCategory } from "@/app/data/admin/admin-get-categories";

import { deleteCategoryAction } from "../actions";

interface CategoryRowProps {
  category: tAdminCategory;
}

export function CategoryRow({ category }: CategoryRowProps) {
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const coursesLabel = `${category.courseCount} ${category.courseCount === 1 ? "course" : "courses"}`;

  return (
    <div className="group flex flex-col rounded-xl border border-border bg-card text-card-foreground shadow-xs transition-shadow hover:shadow-md">
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <TagIcon className="size-4" />
            </div>
            <div className="min-w-0">
              <h3 className="truncate text-sm font-semibold">{category.name}</h3>
              <p className="truncate text-xs text-muted-foreground">
                {category.slug}
              </p>
            </div>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger
              nativeButton
              className={cn(
                "-mr-1.5 -mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground data-popup-open:bg-muted data-popup-open:text-foreground",
              )}
              aria-label="Category actions"
            >
              <MoreHorizontalIcon className="size-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" sideOffset={2}>
              <DropdownMenuItem
                render={
                  <Link href={`/admin/categories/${category.id}/edit`} />
                }
              >
                <PencilIcon />
                Edit
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant="destructive"
                onClick={() => setIsDeleteOpen(true)}
              >
                <Trash2Icon />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Badge variant="secondary" className="tabular-nums">
            {coursesLabel}
          </Badge>
        </div>
      </div>

      <div className="flex items-center gap-2 border-t border-border p-3">
        <Button
          variant="outline"
          size="sm"
          render={<Link href={`/admin/categories/${category.id}/edit`} />}
          nativeButton={false}
          className="flex-1"
        >
          <PencilIcon className="size-4" />
          Edit
        </Button>
        <Button
          variant="destructive"
          size="sm"
          onClick={() => setIsDeleteOpen(true)}
          className="flex-1"
        >
          <Trash2Icon className="size-4" />
          Delete
        </Button>
      </div>

      <ConfirmDeleteDialog
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        title="Delete category?"
        description={
          <>
            This permanently deletes <strong>{category.name}</strong>.
            {category.courseCount > 0
              ? ` It will be removed from ${coursesLabel}, which will stay.`
              : null}
          </>
        }
        action={deleteCategoryAction.bind(null, { id: category.id })}
      />
    </div>
  );
}