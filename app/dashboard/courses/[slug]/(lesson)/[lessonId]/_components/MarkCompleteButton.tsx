"use client";

import { useState } from "react";
import { CheckCircle2Icon, CircleIcon, Loader2Icon } from "lucide-react";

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

import { useLessonCompletion } from "./LessonCompletion";

export function MarkCompleteButton() {
  const { completed, isPending, setCompletion } = useLessonCompletion();
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  if (!completed) {
    return (
      <Button
        variant="outline"
        size="lg"
        className="w-full sm:w-auto"
        onClick={() => setCompletion(true)}
        disabled={isPending}
      >
        {isPending ? (
          <Loader2Icon className="size-4 animate-spin" />
        ) : (
          <CircleIcon className="size-4" />
        )}
        Mark as completed
      </Button>
    );
  }

  async function handleUndo() {
    await setCompletion(false);
    setIsConfirmOpen(false);
  }

  return (
    <AlertDialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
      <AlertDialogTrigger
        render={
          <Button
            variant="outline"
            size="lg"
            className="w-full sm:w-auto"
            disabled={isPending}
          >
            <CheckCircle2Icon className="size-4 text-success" />
            Completed
          </Button>
        }
      />
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Mark as incomplete?</AlertDialogTitle>
          <AlertDialogDescription>
            This lesson will be removed from your completed progress.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => setIsConfirmOpen(false)}
            disabled={isPending}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={handleUndo}
            disabled={isPending}
          >
            {isPending ? (
              <Loader2Icon className="size-4 animate-spin" />
            ) : (
              "Mark as incomplete"
            )}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
