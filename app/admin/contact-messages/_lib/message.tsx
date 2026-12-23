import type { tContactMessage } from "@/app/data/admin/admin-get-contact-messages";

import { deleteContactMessage } from "../actions";

export function getReplyHref({ email }: tContactMessage) {
  const subject = encodeURIComponent("Re: Your message to KnowSphere");
  return `mailto:${email}?subject=${subject}`;
}

export function getDeletion({ id, name, email }: tContactMessage) {
  return {
    title: "Delete message?",
    description: (
      <>
        This permanently deletes the message from <strong>{name}</strong> (
        {email}).
      </>
    ),
    action: deleteContactMessage.bind(null, { messageId: id }),
  };
}
