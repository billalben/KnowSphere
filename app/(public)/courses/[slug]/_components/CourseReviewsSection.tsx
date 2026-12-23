"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { StarIcon } from "lucide-react";

import { ReviewForm } from "./ReviewForm";
import { ReviewItem } from "./ReviewItem";
import { EmptyState } from "@/components/general/EmptyState";
import { ListPagination } from "@/components/list/ListPagination";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import type { Page } from "@/lib/pagination";
import { type tCourseReviewView } from "@/types/course-reviews";

const ANCHOR = "reviews";

interface CourseReviewsSectionProps {
  courseId: string;
  isEnrolled: boolean;
  currentUserId: string | null;
  reviews: Page<tCourseReviewView>;
  /** URL parameter that holds the page of reviews. */
  pageParam: string;
  averageRating: number;
  myReview: tCourseReviewView | null;
}

export function CourseReviewsSection({
  courseId,
  isEnrolled,
  currentUserId,
  reviews,
  pageParam,
  averageRating,
  myReview,
}: CourseReviewsSectionProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [editing, setEditing] = useState(false);
  const { items, page, pageSize, total } = reviews;

  function onReviewSubmitted() {
    setEditing(false);
    // A new review is the first one on the first page.
    if (!myReview && page > 1) router.push(`${pathname}#${ANCHOR}`);
    else router.refresh();
  }

  const showForm = isEnrolled && (editing || !myReview);

  return (
    <section id={ANCHOR} className="scroll-mt-24 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <h2 className="text-xl md:text-2xl font-semibold tracking-tight">
            Student Reviews
          </h2>
          {total > 0 ? (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span className="text-base font-semibold text-foreground tabular-nums">
                {averageRating.toFixed(1)}
              </span>
              <StarIcon className="size-4 fill-rating text-rating" />
              <span>·</span>
              <span>
                {total} {total === 1 ? "review" : "reviews"}
              </span>
            </div>
          ) : null}
        </div>

        {isEnrolled && myReview && !editing ? (
          <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
            Edit your review
          </Button>
        ) : null}
      </div>

      {showForm ? (
        <ReviewForm
          courseId={courseId}
          existingReview={editing ? myReview : null}
          onSuccess={onReviewSubmitted}
          onCancel={editing ? () => setEditing(false) : undefined}
        />
      ) : null}

      {total === 0 ? (
        <EmptyState
          icon={StarIcon}
          title="No reviews yet"
          description={
            isEnrolled
              ? "Be the first to share your experience with this course."
              : "Enroll in the course to leave a review."
          }
        />
      ) : (
        <div className="rounded-xl border border-border bg-card">
          {items.map((review, idx) => (
            <div key={review.id}>
              {idx > 0 ? <Separator /> : null}
              <div className="px-5">
                <ReviewItem
                  review={review}
                  currentUserId={currentUserId}
                  onEdit={() => setEditing(true)}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      <ListPagination
        page={page}
        pageSize={pageSize}
        total={total}
        noun={["review", "reviews"]}
        param={pageParam}
        anchor={ANCHOR}
      />
    </section>
  );
}
