"use client";

import { useState, type ReactNode } from "react";
import { MoreHorizontalIcon, Trash2Icon } from "lucide-react";

import { ConfirmDeleteDialog } from "@/components/general/ConfirmDeleteDialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { tApiResponse } from "@/types/api";

interface RowMenuProps {
  /** The item's name, for screen readers. */
  itemName: string;
  /** Menu items other than delete. */
  children?: ReactNode;
  deletion?: {
    title: string;
    description: ReactNode;
    /** Server action with its arguments already bound. */
    action: () => Promise<tApiResponse<unknown>>;
  };
}

/** The actions of one list item, the same in tables and cards. */
export function RowMenu({ itemName, children, deletion }: RowMenuProps) {
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          nativeButton
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Actions for ${itemName}`}
            />
          }
        >
          <MoreHorizontalIcon />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-44">
          {children}
          {children && deletion ? <DropdownMenuSeparator /> : null}
          {deletion ? (
            <DropdownMenuItem
              variant="destructive"
              onClick={() => setIsDeleteOpen(true)}
            >
              <Trash2Icon />
              Delete
            </DropdownMenuItem>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>

      {deletion ? (
        <ConfirmDeleteDialog
          open={isDeleteOpen}
          onOpenChange={setIsDeleteOpen}
          {...deletion}
        />
      ) : null}
    </>
  );
}
