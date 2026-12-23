"use client";

import { useRef, type ReactElement } from "react";
import { MailIcon, Trash2Icon } from "lucide-react";

import type { tContactMessage } from "@/app/data/admin/admin-get-contact-messages";
import { ConfirmDeleteDialog } from "@/components/general/ConfirmDeleteDialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { formatDate } from "@/lib/format/date";

import { getDeletion, getReplyHref } from "../_lib/message";

interface MessageDialogProps {
  message: tContactMessage;
  /** The button that opens the dialog. */
  trigger?: ReactElement;
  /** Set both to open it from elsewhere, for example a menu item. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function MessageDialog({
  message,
  trigger,
  open,
  onOpenChange,
}: MessageDialogProps) {
  // Otherwise the first button gets the focus, which is Delete.
  const contentRef = useRef<HTMLDivElement>(null);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {trigger ? <DialogTrigger render={trigger} /> : null}
      <DialogContent
        ref={contentRef}
        initialFocus={contentRef}
        className="sm:max-w-lg"
      >
        <DialogHeader>
          <DialogTitle className="pr-8 break-words">{message.name}</DialogTitle>
          <DialogDescription className="break-all">
            {message.email},{" "}
            {formatDate(message.createdAt, {
              hour: "numeric",
              minute: "2-digit",
            })}
          </DialogDescription>
        </DialogHeader>
        <p className="max-h-[50vh] overflow-y-auto leading-relaxed break-words whitespace-pre-wrap">
          {message.message}
        </p>
        <DialogFooter>
          <ConfirmDeleteDialog
            {...getDeletion(message)}
            trigger={
              <Button variant="destructive">
                <Trash2Icon />
                Delete
              </Button>
            }
          />
          <Button
            nativeButton={false}
            render={<a href={getReplyHref(message)} />}
          >
            <MailIcon />
            Reply
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
