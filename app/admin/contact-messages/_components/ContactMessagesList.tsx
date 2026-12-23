import { MessageCircleIcon } from "lucide-react";

import {
  adminGetContactMessages,
  type tContactMessage,
} from "@/app/data/admin/admin-get-contact-messages";
import { EmptyState } from "@/components/general/EmptyState";
import { ListCard, ListCards } from "@/components/list/ListCard";
import { ListPagination } from "@/components/list/ListPagination";
import { ListTable, type ListColumn } from "@/components/list/ListTable";
import { Badge } from "@/components/ui/badge";
import { TableCell, TableRow } from "@/components/ui/table";
import { formatDate } from "@/lib/format/date";
import { readPage, readParam, type SearchParams } from "@/lib/list-params";
import type { ListView } from "@/lib/list-preferences";

import { MessageExcerpt } from "./MessageExcerpt";
import { MessageRowActions } from "./MessageRowActions";

const FROM_MD = "hidden md:table-cell";

// The sender column is hidden there, so this one starts the row.
const FIRST_ON_PHONES = "max-md:pl-4";

const COLUMNS: ListColumn[] = [
  { label: "From", className: FROM_MD },
  { label: "Message", className: FIRST_ON_PHONES },
  { label: "Date", className: `${FROM_MD} text-right` },
  { label: "Actions", className: "w-12", isLabelHidden: true },
];

interface ContactMessagesListProps {
  searchParams: SearchParams;
  view: ListView;
  pageSize: number;
}

export async function ContactMessagesList({
  searchParams,
  view,
  pageSize,
}: ContactMessagesListProps) {
  const q = readParam(searchParams, "q");
  const messages = await adminGetContactMessages({
    q,
    page: readPage(searchParams),
    pageSize,
  });

  if (messages.total === 0) {
    return (
      <EmptyState
        fill={!q}
        icon={MessageCircleIcon}
        title={q ? "No messages found" : "No messages yet"}
        description={
          q
            ? "Try another search."
            : "Messages from the contact form will appear here."
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      {view === "table" ? (
        <ListTable columns={COLUMNS}>
          {messages.items.map((message) => (
            <TableRow key={message.id}>
              <TableCell className={`${FROM_MD} max-w-56 align-top`}>
                <div className="flex items-center gap-2">
                  <p className="truncate font-medium">{message.name}</p>
                  <SenderBadge message={message} />
                </div>
                <p className="truncate text-xs text-muted-foreground">
                  {message.email}
                </p>
              </TableCell>
              <TableCell
                className={`${FIRST_ON_PHONES} align-top whitespace-normal`}
              >
                <p className="mb-1 font-medium break-words md:hidden">
                  {message.name}
                </p>
                <MessageExcerpt message={message} />
                <p className="mt-1 text-xs text-muted-foreground md:hidden">
                  {formatDate(message.createdAt)}
                </p>
              </TableCell>
              <TableCell
                className={`${FROM_MD} text-right align-top text-muted-foreground`}
              >
                {formatDate(message.createdAt)}
              </TableCell>
              <TableCell className="text-right align-top">
                <MessageRowActions message={message} />
              </TableCell>
            </TableRow>
          ))}
        </ListTable>
      ) : (
        <ListCards>
          {messages.items.map((message) => (
            <ListCard
              key={message.id}
              title={message.name}
              subtitle={message.email}
              menu={<MessageRowActions message={message} />}
              footer={
                <>
                  <span>{formatDate(message.createdAt)}</span>
                  <SenderBadge message={message} />
                </>
              }
            >
              <MessageExcerpt message={message} />
            </ListCard>
          ))}
        </ListCards>
      )}

      <ListPagination
        page={messages.page}
        pageSize={messages.pageSize}
        total={messages.total}
        noun={["message", "messages"]}
      />
    </div>
  );
}

/** Whether the sender was signed in. */
function SenderBadge({ message }: { message: tContactMessage }) {
  return (
    <Badge variant={message.userId ? "secondary" : "outline"}>
      {message.userId ? "Account" : "Guest"}
    </Badge>
  );
}
