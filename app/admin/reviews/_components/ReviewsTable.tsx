import Link from "next/link";
import { StarIcon, Trash2Icon } from "lucide-react";

import { adminGetReviews } from "@/app/data/admin/admin-get-reviews";
import { ConfirmDeleteDialog } from "@/components/general/ConfirmDeleteDialog";
import { EmptyState } from "@/components/general/EmptyState";
import { StarRating } from "@/components/general/StarRating";
import { UserAvatar } from "@/components/general/UserAvatar";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate } from "@/lib/format/date";
import { readPage, readParam, type SearchParams } from "@/lib/list-params";

import { ListPagination } from "../../_components/ListPagination";
import { deleteReviewAction } from "../actions";

export async function ReviewsTable({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const q = readParam(searchParams, "q");
  const rating = Number(readParam(searchParams, "rating"));
  const reviews = await adminGetReviews({
    q,
    rating: rating >= 1 && rating <= 5 ? Math.round(rating) : undefined,
    page: readPage(searchParams),
  });

  if (reviews.total === 0) {
    return (
      <EmptyState
        icon={StarIcon}
        title={q || rating ? "No reviews found" : "No reviews yet"}
        description={
          q || rating
            ? "Try another search or rating."
            : "Learners' ratings and comments will appear here."
        }
      />
    );
  }

  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-xl border">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead className="px-4">Review</TableHead>
              <TableHead className="hidden md:table-cell">Learner</TableHead>
              <TableHead className="hidden text-right lg:table-cell">
                Date
              </TableHead>
              <TableHead className="w-12 pr-3">
                <span className="sr-only">Delete</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {reviews.items.map((review) => (
              <TableRow key={review.id}>
                <TableCell className="min-w-56 px-4 py-3 whitespace-normal">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <StarRating value={review.rating} size="sm" />
                    <Link
                      href={`/admin/courses/${review.course.id}/edit`}
                      className="font-medium hover:underline"
                    >
                      {review.course.title}
                    </Link>
                  </div>
                  <p className="mt-1.5 max-w-prose leading-relaxed text-pretty">
                    {review.comment}
                  </p>
                  <p className="mt-1.5 text-xs text-muted-foreground md:hidden">
                    {review.user.name}, {formatDate(review.createdAt)}
                  </p>
                </TableCell>
                <TableCell className="hidden align-top md:table-cell">
                  <Link
                    href={`/admin/users/${review.user.id}`}
                    className="flex items-center gap-2 py-1 hover:underline"
                  >
                    <UserAvatar
                      name={review.user.name}
                      image={review.user.image}
                    />
                    {review.user.name}
                  </Link>
                </TableCell>
                <TableCell className="hidden py-3 text-right align-top text-muted-foreground lg:table-cell">
                  {formatDate(review.createdAt)}
                  {review.isEdited ? (
                    <span className="block text-xs">Edited</span>
                  ) : null}
                </TableCell>
                <TableCell className="pr-3 text-right align-top">
                  <ConfirmDeleteDialog
                    title="Delete review?"
                    description={
                      <>
                        This permanently deletes the review by{" "}
                        <strong>{review.user.name}</strong>.
                      </>
                    }
                    action={deleteReviewAction.bind(null, {
                      reviewId: review.id,
                    })}
                    trigger={
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Delete review by ${review.user.name}`}
                      >
                        <Trash2Icon />
                      </Button>
                    }
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ListPagination
        basePath="/admin/reviews"
        searchParams={searchParams}
        page={reviews.page}
        pageSize={reviews.pageSize}
        total={reviews.total}
        noun={["review", "reviews"]}
      />
    </div>
  );
}
