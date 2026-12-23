"use client";

import { useRouter } from "next/navigation";
import {
  useState,
  useTransition,
  type ReactElement,
  type ReactNode,
} from "react";
import { Loader2Icon } from "lucide-react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { tryCatch } from "@/lib/try-catch";
import type { tApiResponse } from "@/types/api";

interface ConfirmDeleteDialogProps {
  title: string;
  description: ReactNode;
  /** Server action with its arguments already bound. */
  action: () => Promise<tApiResponse<unknown>>;
  /** The button that opens the dialog. */
  trigger?: ReactElement;
  /** Set both to open it from elsewhere, for example a menu item. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function ConfirmDeleteDialog({
  title,
  description,
  action,
  trigger,
  open,
  onOpenChange,
}: ConfirmDeleteDialogProps) {
  const router = useRouter();
  const [isOpenInternally, setIsOpenInternally] = useState(false);
  const [isPending, startTransition] = useTransition();

  const setOpen = (next: boolean) => {
    setIsOpenInternally(next);
    onOpenChange?.(next);
  };

  const handleDelete = () => {
    startTransition(async () => {
      const { data: result, error } = await tryCatch(action());

      if (error || !result) {
        toast.error("An unexpected error occurred. Please try again.");
        return;
      }
      if (result.status === "error") {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      setOpen(false);
      router.refresh();
    });
  };

  return (
    <AlertDialog
      open={open ?? isOpenInternally}
      onOpenChange={(next) => {
        if (!isPending) setOpen(next);
      }}
    >
      {trigger ? <AlertDialogTrigger render={trigger} /> : null}
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => setOpen(false)}
            disabled={isPending}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={handleDelete}
            disabled={isPending}
          >
            {isPending ? (
              <>
                <Loader2Icon className="size-4 animate-spin" />
                Deleting...
              </>
            ) : (
              "Delete"
            )}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
