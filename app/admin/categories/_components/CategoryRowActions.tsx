"use client";

import { useState } from "react";
import { PencilIcon } from "lucide-react";

import type { tAdminCategory } from "@/app/data/admin/admin-get-categories";
import { RowMenu } from "@/components/list/RowMenu";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";

import { deleteCategoryAction } from "../actions";
import { CategoryDialog } from "./CategoryDialog";

export function CategoryRowActions({ category }: { category: tAdminCategory }) {
  const [isEditOpen, setIsEditOpen] = useState(false);
  const { courses } = category._count;

  return (
    <>
      <RowMenu
        itemName={category.name}
        deletion={{
          title: "Delete category?",
          description: (
            <>
              This permanently deletes <strong>{category.name}</strong>.
              {courses > 0
                ? ` It will be removed from ${courses} ${courses === 1 ? "course" : "courses"}, which will stay.`
                : null}
            </>
          ),
          action: deleteCategoryAction.bind(null, { id: category.id }),
        }}
      >
        <DropdownMenuItem onClick={() => setIsEditOpen(true)}>
          <PencilIcon />
          Edit
        </DropdownMenuItem>
      </RowMenu>

      <CategoryDialog
        category={category}
        open={isEditOpen}
        onOpenChange={setIsEditOpen}
      />
    </>
  );
}
