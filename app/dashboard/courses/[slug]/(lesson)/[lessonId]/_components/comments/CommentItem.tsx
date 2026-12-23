"use client";

import { useState, useTransition } from "react";
import { CornerDownRightIcon, MessageCircleIcon } from "lucide-react";
import { toast } from "sonner";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { tryCatch } from "@/lib/try-catch";
import { LAST_PAGE } from "@/lib/pagination";
import { ListPagination } from "@/components/list/ListPagination";
import { RelativeTime } from "@/components/general/RelativeTime";
import { type tCommentPage, type tLessonCommentView } from "@/types/comments";

import { getRepliesPageAction } from "../../_actions/comment-pages";
import {
  createReplyAction,
  deleteCommentAction,
  editCommentAction,
} from "../../_actions/comments";
import { CommentForm } from "./CommentForm";
import { CommentMenu } from "./CommentMenu";
import { CommentItemSkeleton } from "./CommentItemSkeleton";
import { LikeButton } from "./LikeButton";

interface CommentItemProps {
  comment: tLessonCommentView;
  currentUserId: string;
  currentUserRole: string | null;
  variant?: "root" | "reply";
  /** Replies per page. Only comments have replies. */
  replyPageSize?: number;
  onDelete?: () => void;
}

export function CommentItem({
  comment,
  currentUserId,
  currentUserRole,
  variant = "root",
  replyPageSize,
  onDelete,
}: CommentItemProps) {
  const [c, setC] = useState(comment);
  const [isEditing, setIsEditing] = useState(false);
  const [, startDelete] = useTransition();

  const [isReplying, setIsReplying] = useState(false);
  const [replies, setReplies] = useState<tCommentPage | null>(null);
  const [isLoadingReplies, startLoadingReplies] = useTransition();

  const isRoot = variant === "root";
  const isAdmin = c.author.role === "admin";
  const canEdit = c.author.id === currentUserId;
  const canDelete =
    c.author.id === currentUserId || currentUserRole === "admin";

  async function submitEdit(content: string): Promise<boolean> {
    const { data: result, error } = await tryCatch(
      editCommentAction({ commentId: c.id, content }),
    );

    if (error || !result) {
      toast.error("Unexpected error. Please try again.");
      return false;
    }

    if (result.status === "error") {
      toast.error(result.message);
      return false;
    }

    if (result.data) {
      setC(result.data);
    }
    setIsEditing(false);
    return true;
  }

  function handleDelete() {
    startDelete(async () => {
      const { data: result, error } = await tryCatch(
        deleteCommentAction({ commentId: c.id }),
      );

      if (error || !result) {
        toast.error("Unexpected error. Please try again.");
        return;
      }

      if (result.status === "error") {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      onDelete?.();
    });
  }

  function loadReplies(page: number) {
    if (isLoadingReplies) return;

    startLoadingReplies(async () => {
      const { data: result, error } = await tryCatch(
        getRepliesPageAction({
          commentId: c.id,
          page,
          pageSize: replyPageSize,
        }),
      );

      if (error || !result || result.status === "error" || !result.data) {
        toast.error(result?.message ?? "Failed to load replies");
        return;
      }

      const { data } = result;
      setReplies(data);
      setC((prev) => ({ ...prev, replyCount: data.total }));
    });
  }

  async function submitReply(content: string): Promise<boolean> {
    const { data: result, error } = await tryCatch(
      createReplyAction({ commentId: c.id, content }),
    );

    if (error || !result) {
      toast.error("Unexpected error. Please try again.");
      return false;
    }

    if (result.status === "error") {
      toast.error(result.message);
      return false;
    }

    setIsReplying(false);
    // Replies run oldest first, so the new one is on the last page.
    loadReplies(LAST_PAGE);
    return true;
  }

  return (
    <div
      className={cn(
        "flex gap-3",
        isRoot ? "py-4" : "py-2.5",
        isAdmin && "rounded-lg bg-primary/5 p-3",
      )}
    >
      <Avatar size={isRoot ? "default" : "sm"}>
        {c.author.image ? (
          <AvatarImage src={c.author.image} alt={c.author.name} />
        ) : null}
        <AvatarFallback>{c.author.name.charAt(0).toUpperCase()}</AvatarFallback>
      </Avatar>

      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="text-sm font-medium">{c.author.name}</span>
          {isAdmin ? (
            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary">
              Admin
            </span>
          ) : null}
          <RelativeTime
            date={c.createdAt}
            className="text-xs text-muted-foreground"
          />
          {c.isEdited ? (
            <span className="text-xs italic text-muted-foreground">
              (edited)
            </span>
          ) : null}
          <div className="ml-auto">
            <CommentMenu
              canEdit={canEdit}
              canDelete={canDelete}
              onEdit={() => setIsEditing(true)}
              onDelete={handleDelete}
            />
          </div>
        </div>

        {isEditing ? (
          <CommentForm
            defaultValue={c.content}
            submitLabel="Save"
            resetOnSuccess={false}
            onSubmit={submitEdit}
            onCancel={() => setIsEditing(false)}
          />
        ) : (
          <p className="whitespace-pre-wrap text-sm">{c.content}</p>
        )}

        <div className="flex items-center gap-1">
          <LikeButton
            commentId={c.id}
            likedByMe={c.likedByMe}
            likeCount={c.likeCount}
          />
          {isRoot ? (
            <Button
              variant="ghost"
              size="xs"
              className="text-muted-foreground"
              onClick={() => setIsReplying((value) => !value)}
            >
              <CornerDownRightIcon />
              Reply
            </Button>
          ) : null}
        </div>

        {isRoot && isReplying ? (
          <CommentForm
            onSubmit={submitReply}
            submitLabel="Reply"
            placeholder="Write a reply..."
            onCancel={() => setIsReplying(false)}
          />
        ) : null}

        {isRoot && c.replyCount > 0 && !replies ? (
          <Button
            variant="link"
            size="sm"
            className="h-auto px-0 text-muted-foreground"
            onClick={() => loadReplies(1)}
            disabled={isLoadingReplies}
          >
            <MessageCircleIcon />
            View {c.replyCount} {c.replyCount === 1 ? "reply" : "replies"}
          </Button>
        ) : null}

        {isRoot && isLoadingReplies && !replies ? (
          <div className="space-y-2 border-l-2 border-border pl-4">
            <CommentItemSkeleton />
            <CommentItemSkeleton />
          </div>
        ) : null}

        {isRoot && replies && replies.total > 0 ? (
          <div
            aria-busy={isLoadingReplies}
            className={cn(
              "mt-2 space-y-2 border-l-2 border-border pl-4 transition-opacity",
              isLoadingReplies && "opacity-50",
            )}
          >
            {replies.items.map((reply) => (
              <CommentItem
                key={reply.id}
                comment={reply}
                currentUserId={currentUserId}
                currentUserRole={currentUserRole}
                variant="reply"
                onDelete={() => loadReplies(replies.page)}
              />
            ))}
            <ListPagination
              page={replies.page}
              pageSize={replies.pageSize}
              total={replies.total}
              noun={["reply", "replies"]}
              onPageChange={loadReplies}
              isCompact
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}
