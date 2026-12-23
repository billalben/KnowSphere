"use client";

import { useState } from "react";
import { MailIcon, MailOpenIcon } from "lucide-react";

import type { tContactMessage } from "@/app/data/admin/admin-get-contact-messages";
import { RowMenu } from "@/components/list/RowMenu";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";

import { getDeletion, getReplyHref } from "../_lib/message";
import { MessageDialog } from "./MessageDialog";

export function MessageRowActions({ message }: { message: tContactMessage }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <RowMenu
        itemName={`the message from ${message.name}`}
        deletion={getDeletion(message)}
      >
        <DropdownMenuItem onClick={() => setIsOpen(true)}>
          <MailOpenIcon />
          Read
        </DropdownMenuItem>
        <DropdownMenuItem render={<a href={getReplyHref(message)} />}>
          <MailIcon />
          Reply
        </DropdownMenuItem>
      </RowMenu>

      <MessageDialog message={message} open={isOpen} onOpenChange={setIsOpen} />
    </>
  );
}
