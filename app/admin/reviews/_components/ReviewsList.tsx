import Link from "next/link";
import { BookOpenIcon, StarIcon, UserIcon } from "lucide-react";

import { adminGetReviews } from "@/app/data/admin/admin-get-reviews";
import { EmptyState } from "@/components/general/EmptyState";
import { StarRating } from "@/components/general/StarRating";
import { UserAvatar } from "@/components/general/UserAvatar";
import { ListCard, ListCards } from "@/components/list/ListCard";
import { ListPagination } from "@/components/list/ListPagination";
import { ListTable, type ListColumn } from "@/components/list/ListTable";
import { RowMenu } from "@/components/list/RowMenu";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { TableCell, TableRow } from "@/components/ui/table";
import { formatDate } from "@/lib/format/date";
import { readPage, readParam, type SearchParams } from "@/lib/list-params";
import type { ListView } from "@/lib/list-preferences";

import { deleteReviewAction } from "../actions";

const FROM_MD = "hidden md:table-cell";
const FROM_LG = "hidden text-right lg:table-cell";

const COLUMNS: ListColumn[] = [
  { label: "Review" },
  { label: "Learner", className: FROM_MD },
  { label: "Date", className: FROM_LG },
  { label: "Actions", className: "w-12", isLabelHidden: true },
];

type Review = Awaited<ReturnType<typeof adminGetReviews>>["items"][number];

interface ReviewsListProps {
  searchParams: SearchParams;
  view: ListView;
  pageSize: number;
}

export async function ReviewsList({
  searchParams,
  view,
  pageSize,
}: ReviewsListProps) {
  const q = readParam(searchParams, "q");
  const rating = Number(readParam(searchParams, "rating"));
  const reviews = await adminGetReviews({
    q,
    rating: rating >= 1 && rating <= 5 ? Math.round(rating) : undefined,
    page: readPage(searchParams),
    pageSize,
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
    <div className="space-y-4">
      {view === "table" ? (
        <ListTable columns={COLUMNS}>
          {reviews.items.map((review) => (
            <TableRow key={review.id}>
              <TableCell className="min-w-56 py-3 whitespace-normal">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <StarRating value={review.rating} size="sm" />
                  <CourseLink review={review} />
                </div>
                <p className="mt-1.5 max-w-prose leading-relaxed text-pretty">
                  {review.comment}
                </p>
                <p className="mt-1.5 text-xs text-muted-foreground md:hidden">
                  {review.user.name}, {formatDate(review.createdAt)}
                </p>
              </TableCell>
              <TableCell className={`${FROM_MD} align-top`}>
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
              <TableCell
                className={`${FROM_LG} py-3 align-top text-muted-foreground`}
              >
                {formatDate(review.createdAt)}
                {review.isEdited ? (
                  <span className="block text-xs">Edited</span>
                ) : null}
              </TableCell>
              <TableCell className="text-right align-top">
                <ReviewMenu review={review} />
              </TableCell>
            </TableRow>
          ))}
        </ListTable>
      ) : (
        <ListCards>
          {reviews.items.map((review) => (
            <ListCard
              key={review.id}
              icon={
                <UserAvatar name={review.user.name} image={review.user.image} />
              }
              title={
                <Link
                  href={`/admin/users/${review.user.id}`}
                  className="hover:underline"
                >
                  {review.user.name}
                </Link>
              }
              subtitle={review.course.title}
              menu={<ReviewMenu review={review} />}
              footer={
                <>
                  <span>{formatDate(review.createdAt)}</span>
                  {review.isEdited ? <span>Edited</span> : null}
                </>
              }
            >
              <StarRating value={review.rating} size="sm" />
              <p className="text-sm leading-relaxed text-pretty">
                {review.comment}
              </p>
            </ListCard>
          ))}
        </ListCards>
      )}

      <ListPagination
        page={reviews.page}
        pageSize={reviews.pageSize}
        total={reviews.total}
        noun={["review", "reviews"]}
      />
    </div>
  );
}

function CourseLink({ review }: { review: Review }) {
  return (
    <Link
      href={`/admin/courses/${review.course.id}/edit`}
      className="font-medium hover:underline"
    >
      {review.course.title}
    </Link>
  );
}

function ReviewMenu({ review }: { review: Review }) {
  return (
    <RowMenu
      itemName={`the review by ${review.user.name}`}
      deletion={{
        title: "Delete review?",
        description: (
          <>
            This permanently deletes the review by{" "}
            <strong>{review.user.name}</strong>.
          </>
        ),
        action: deleteReviewAction.bind(null, { reviewId: review.id }),
      }}
    >
      <DropdownMenuItem
        render={<Link href={`/admin/users/${review.user.id}`} />}
      >
        <UserIcon />
        View learner
      </DropdownMenuItem>
      <DropdownMenuItem
        render={<Link href={`/admin/courses/${review.course.id}/edit`} />}
      >
        <BookOpenIcon />
        View course
      </DropdownMenuItem>
    </RowMenu>
  );
}
