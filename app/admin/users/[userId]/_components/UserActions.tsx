"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Loader2Icon } from "lucide-react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { tryCatch } from "@/lib/try-catch";
import type { tApiResponse } from "@/types/api";

import {
  banUserAction,
  setUserRoleAction,
  unbanUserAction,
} from "../actions";

const BAN_LENGTHS = [
  { value: "7", label: "7 days" },
  { value: "30", label: "30 days" },
  { value: "forever", label: "Until I lift it" },
];

interface UserActionsProps {
  userId: string;
  name: string;
  isAdmin: boolean;
  isBanned: boolean;
}

export function UserActions({
  userId,
  name,
  isAdmin,
  isBanned,
}: UserActionsProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [dialog, setDialog] = useState<"role" | "ban" | null>(null);
  const [reason, setReason] = useState("");
  const [length, setLength] = useState("7");

  function run(action: () => Promise<tApiResponse<null>>) {
    startTransition(async () => {
      const { data: result, error } = await tryCatch(action());
      if (error || !result) {
        toast.error("Unexpected error. Please try again.");
        return;
      }
      if (result.status === "error") {
        toast.error(result.message);
        return;
      }
      toast.success(result.message);
      setDialog(null);
      setReason("");
      router.refresh();
    });
  }

  function handleBan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    run(() =>
      banUserAction({
        userId,
        reason,
        days: length === "forever" ? null : Number(length),
      }),
    );
  }

  const spinner = isPending ? (
    <Loader2Icon className="size-4 animate-spin" />
  ) : null;

  return (
    <>
      {isBanned ? null : (
        <Button variant="outline" onClick={() => setDialog("role")}>
          {isAdmin ? "Remove admin role" : "Make admin"}
        </Button>
      )}
      {isBanned ? (
        <Button
          variant="outline"
          disabled={isPending}
          onClick={() => run(() => unbanUserAction({ userId }))}
        >
          {spinner}
          Lift ban
        </Button>
      ) : isAdmin ? null : (
        <Button variant="destructive" onClick={() => setDialog("ban")}>
          Ban user
        </Button>
      )}

      <AlertDialog
        open={dialog === "role"}
        onOpenChange={(open) => {
          if (!open && !isPending) setDialog(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {isAdmin ? "Remove admin role?" : "Make this user an admin?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {isAdmin
                ? `${name} loses access to the admin area right away.`
                : `${name} will be able to edit every course, manage users and read contact messages.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <Button
              variant="outline"
              disabled={isPending}
              onClick={() => setDialog(null)}
            >
              Cancel
            </Button>
            <Button
              variant={isAdmin ? "destructive" : "default"}
              disabled={isPending}
              onClick={() =>
                run(() =>
                  setUserRoleAction({
                    userId,
                    role: isAdmin ? "user" : "admin",
                  }),
                )
              }
            >
              {spinner}
              {isAdmin ? "Remove role" : "Make admin"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={dialog === "ban"}
        onOpenChange={(open) => {
          if (!open && !isPending) setDialog(null);
        }}
      >
        <AlertDialogContent>
          <form onSubmit={handleBan} className="grid gap-4">
            <AlertDialogHeader>
              <AlertDialogTitle>Ban {name}?</AlertDialogTitle>
              <AlertDialogDescription>
                They are signed out everywhere and can&apos;t sign in again.
                Their courses and progress are kept.
              </AlertDialogDescription>
            </AlertDialogHeader>

            <Field>
              <FieldLabel htmlFor="ban-reason">Reason</FieldLabel>
              <Textarea
                id="ban-reason"
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                minLength={3}
                maxLength={200}
                required
                placeholder="Only admins see this"
              />
            </Field>

            <Field>
              <FieldLabel htmlFor="ban-length">For how long</FieldLabel>
              <Select
                value={length}
                onValueChange={(value) => setLength(value ?? "7")}
              >
                <SelectTrigger id="ban-length">
                  <SelectValue>
                    {(value) =>
                      BAN_LENGTHS.find((option) => option.value === value)
                        ?.label
                    }
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {BAN_LENGTHS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>

            <AlertDialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={isPending}
                onClick={() => setDialog(null)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="destructive" disabled={isPending}>
                {spinner}
                Ban user
              </Button>
            </AlertDialogFooter>
          </form>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
