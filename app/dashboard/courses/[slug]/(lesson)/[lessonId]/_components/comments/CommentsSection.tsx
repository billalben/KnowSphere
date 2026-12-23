"use client";

import { useRef, useState, useTransition } from "react";
import { ArrowUpDownIcon, CheckIcon } from "lucide-react";
import { toast } from "sonner";

import { ListPagination } from "@/components/list/ListPagination";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LAST_PAGE } from "@/lib/pagination";
import { tryCatch } from "@/lib/try-catch";
import { cn } from "@/lib/utils";
import {
  type tCommentPage,
  type tCommentSort,
} from "@/types/comments";

import { getCommentsPageAction } from "../../_actions/comment-pages";
import { createCommentAction } from "../../_actions/comments";
import { CommentForm } from "./CommentForm";
import { CommentItem } from "./CommentItem";

interface CommentsSectionProps {
  lessonId: string;
  initialPage: tCommentPage;
  currentUserId: string;
  currentUserRole: string | null;
}

export function CommentsSection({
  lessonId,
  initialPage,
  currentUserId,
  currentUserRole,
}: CommentsSectionProps) {
  const [{ items, total, page, pageSize }, setCommentPage] =
    useState(initialPage);
  const [sort, setSort] = useState<tCommentSort>("newest");
  const [isLoading, startLoading] = useTransition();
  const listRef = useRef<HTMLDivElement>(null);

  function loadPage(
    next: Partial<{ page: number; pageSize: number; sort: tCommentSort }>,
  ) {
    startLoading(async () => {
      const { data: result, error } = await tryCatch(
        getCommentsPageAction({ lessonId, page, pageSize, sort, ...next }),
      );

      if (error || !result || result.status === "error" || !result.data) {
        toast.error(result?.message ?? "Failed to load comments");
        return;
      }

      setCommentPage(result.data);
      if (next.sort) setSort(next.sort);
    });
  }

  function goToPage(next: number) {
    if (isLoading) return;
    loadPage({ page: next });
    listRef.current?.scrollIntoView({ block: "start" });
  }

  async function submitComment(content: string): Promise<boolean> {
    const { data: result, error } = await tryCatch(
      createCommentAction({ lessonId, content }),
    );

    if (error || !result) {
      toast.error("Unexpected error. Please try again.");
      return false;
    }

    if (result.status === "error") {
      toast.error(result.message);
      return false;
    }

    // Shows the page the new comment is on.
    loadPage({ page: sort === "newest" ? 1 : LAST_PAGE });
    return true;
  }

  return (
    <Card>
      <CardHeader className="flex items-center justify-between">
        <CardTitle>
          Comments{" "}
          <span className="text-muted-foreground text-sm font-normal">
            ({total})
          </span>
        </CardTitle>

        <DropdownMenu>
          <DropdownMenuTrigger
            nativeButton
            className="inline-flex h-8 items-center gap-2 rounded-md border border-border bg-background px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 data-popup-open:bg-muted data-popup-open:text-foreground"
          >
            <ArrowUpDownIcon className="size-3.5" />
            <span>{sort === "oldest" ? "Oldest first" : "Newest first"}</span>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => loadPage({ sort: "oldest", page: 1 })}>
              Oldest first
              {sort === "oldest" ? (
                <CheckIcon className="ml-auto size-4" />
              ) : null}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => loadPage({ sort: "newest", page: 1 })}>
              Newest first
              {sort === "newest" ? (
                <CheckIcon className="ml-auto size-4" />
              ) : null}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        <CommentForm onSubmit={submitComment} />

        {total === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            No comments yet. Be the first to share your thoughts.
          </p>
        ) : (
          <div
            ref={listRef}
            aria-busy={isLoading}
            className={cn(
              "flex scroll-mt-4 flex-col gap-2 transition-opacity",
              isLoading && "opacity-50",
            )}
          >
            {items.map((comment) => (
              <CommentItem
                key={`${comment.id}-${sort}`}
                comment={comment}
                currentUserId={currentUserId}
                currentUserRole={currentUserRole}
                replyPageSize={pageSize}
                onDelete={() => loadPage({})}
              />
            ))}
          </div>
        )}

        <ListPagination
          page={page}
          pageSize={pageSize}
          total={total}
          noun={["comment", "comments"]}
          onPageChange={goToPage}
          onPageSizeChange={(next) => loadPage({ page: 1, pageSize: next })}
        />
      </CardContent>
    </Card>
  );
}
