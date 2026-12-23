"use client";

import type { tContactMessage } from "@/app/data/admin/admin-get-contact-messages";

import { MessageDialog } from "./MessageDialog";

/** The start of a message. Opens the whole of it. */
export function MessageExcerpt({ message }: { message: tContactMessage }) {
  return (
    <MessageDialog
      message={message}
      trigger={
        <button
          type="button"
          title="Read the whole message"
          className="line-clamp-2 max-w-prose rounded-sm text-left text-sm leading-relaxed break-words underline-offset-4 outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          {message.message}
        </button>
      }
    />
  );
}
