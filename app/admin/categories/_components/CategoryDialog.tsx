"use client";

import { useState, type ReactElement } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import { CategoryForm } from "./CategoryForm";

interface CategoryDialogProps {
  /** The category to edit. Leave out to create one. */
  category?: { id: string; name: string };
  /** The button that opens the dialog. */
  trigger?: ReactElement;
  /** Set both to open it from elsewhere, for example a menu item. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function CategoryDialog({
  category,
  trigger,
  open,
  onOpenChange,
}: CategoryDialogProps) {
  const [isOpenInternally, setIsOpenInternally] = useState(false);

  const setOpen = (next: boolean) => {
    setIsOpenInternally(next);
    onOpenChange?.(next);
  };

  return (
    <Dialog open={open ?? isOpenInternally} onOpenChange={setOpen}>
      {trigger ? <DialogTrigger render={trigger} /> : null}
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {category ? "Edit category" : "New category"}
          </DialogTitle>
          <DialogDescription>
            {category
              ? "The new name shows on every course in this category. Its web address changes too."
              : "Courses can belong to more than one category."}
          </DialogDescription>
        </DialogHeader>
        <CategoryForm category={category} onDone={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}
