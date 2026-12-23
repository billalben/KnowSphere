import Link from "next/link";
import { BookmarkIcon } from "lucide-react";

import {
  getMyWishlistCourses,
  type tWishlistCourse,
} from "@/app/data/user/get-wishlist-courses";
import { CourseCard } from "@/app/(public)/courses/_components/CourseCard";
import { CourseImage } from "@/components/general/CourseImage";
import { EmptyState } from "@/components/general/EmptyState";
import { RatingBadge } from "@/components/general/RatingBadge";
import { ListPagination } from "@/components/list/ListPagination";
import { ListTable, type ListColumn } from "@/components/list/ListTable";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import { formatDate } from "@/lib/format/date";
import { formatDuration } from "@/lib/format/duration";
import { formatEnumLabel } from "@/lib/format/enum-label";
import { formatPrice } from "@/lib/format/price";
import type { ListView } from "@/lib/list-preferences";

import { RemoveFromWishlistButton } from "./RemoveFromWishlistButton";

const FROM_SM = "hidden text-right sm:table-cell";
const FROM_MD = "hidden md:table-cell";
const FROM_LG = "hidden text-right lg:table-cell";

const COLUMNS: ListColumn[] = [
  { label: "Course" },
  { label: "Rating", className: FROM_MD },
  { label: "Price", className: FROM_SM },
  { label: "Saved", className: FROM_LG },
  { label: "Actions", className: "w-12", isLabelHidden: true },
];

interface WishlistListProps {
  page: number;
  view: ListView;
  pageSize: number;
}

export async function WishlistList({
  page,
  view,
  pageSize,
}: WishlistListProps) {
  const courses = await getMyWishlistCourses({ page, pageSize });

  if (courses.total === 0) {
    return (
      <EmptyState
        fill
        icon={BookmarkIcon}
        title="Your wishlist is empty"
        description="Browse the catalog and save courses you're interested in."
        action={
          <Link href="/courses" className={buttonVariants()}>
            Browse courses
          </Link>
        }
      />
    );
  }

  return (
    <section className="space-y-4">
      <h2 className="sr-only">Saved courses</h2>

      {view === "table" ? (
        <ListTable columns={COLUMNS}>
          {courses.items.map((course) => (
            <WishlistRow key={course.wishlistItemId} course={course} />
          ))}
        </ListTable>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {courses.items.map((course) => (
            <div key={course.wishlistItemId} className="relative">
              <CourseCard course={course} className="h-full" />
              {course.isEnrolled ? (
                <Badge
                  variant="secondary"
                  className="pointer-events-none absolute top-11 left-3"
                >
                  Enrolled
                </Badge>
              ) : null}
              <RemoveFromWishlistButton
                courseId={course.id}
                title={course.title}
                variant="secondary"
                className="absolute top-3 right-3"
              />
            </div>
          ))}
        </div>
      )}

      <ListPagination
        page={courses.page}
        pageSize={courses.pageSize}
        total={courses.total}
        noun={["course", "courses"]}
      />
    </section>
  );
}

function WishlistRow({ course }: { course: tWishlistCourse }) {
  return (
    <TableRow>
      <TableCell className="max-w-56 sm:max-w-sm">
        <div className="flex items-center gap-3">
          <div className="relative hidden h-10 w-16 shrink-0 overflow-hidden rounded-md bg-muted sm:block">
            <CourseImage
              imageUrl={course.imageUrl}
              alt={course.title}
              sizes="64px"
              compact
            />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Link
                href={`/courses/${course.slug}`}
                className="truncate font-medium hover:underline"
              >
                {course.title}
              </Link>
              {course.isEnrolled ? (
                <Badge variant="secondary">Enrolled</Badge>
              ) : null}
            </div>
            <p className="truncate text-xs text-muted-foreground">
              {formatEnumLabel(course.level)}, {formatDuration(course.duration)}
              <span className="sm:hidden">
                , {formatPrice(course.priceCents)}
              </span>
            </p>
          </div>
        </div>
      </TableCell>
      <TableCell className={FROM_MD}>
        <RatingBadge avg={course.reviewAvg} count={course.reviewCount} />
      </TableCell>
      <TableCell className={`${FROM_SM} tabular-nums`}>
        {formatPrice(course.priceCents)}
      </TableCell>
      <TableCell className={`${FROM_LG} text-muted-foreground`}>
        {formatDate(course.savedAt)}
      </TableCell>
      <TableCell className="text-right">
        <RemoveFromWishlistButton courseId={course.id} title={course.title} />
      </TableCell>
    </TableRow>
  );
}
