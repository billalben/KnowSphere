import Link from "next/link";

import type { tCourse } from "@/app/data/course/get-all-courses";
import { CourseImage } from "@/components/general/CourseImage";
import { LevelBadge } from "@/components/general/LevelBadge";
import { RatingBadge } from "@/components/general/RatingBadge";
import { ListTable, type ListColumn } from "@/components/list/ListTable";
import { TableCell, TableRow } from "@/components/ui/table";
import { formatDuration } from "@/lib/format/duration";
import { formatPrice } from "@/lib/format/price";

const FROM_SM = "hidden sm:table-cell";
const FROM_MD = "hidden md:table-cell";
const FROM_LG = "hidden text-right lg:table-cell";

const COLUMNS: ListColumn[] = [
  { label: "Course" },
  { label: "Level", className: FROM_SM },
  { label: "Rating", className: FROM_MD },
  { label: "Lessons", className: FROM_LG },
  { label: "Length", className: FROM_LG },
  { label: "Price", className: "text-right" },
];

export function CoursesTable({ courses }: { courses: tCourse[] }) {
  return (
    <ListTable columns={COLUMNS}>
      {courses.map((course) => (
        <TableRow key={course.id} className="relative">
          <TableCell className="max-w-56 py-3 sm:max-w-xs lg:max-w-md">
            <div className="flex items-center gap-3">
              <div className="relative hidden h-12 w-20 shrink-0 overflow-hidden rounded-md bg-muted sm:block">
                <CourseImage
                  imageUrl={course.imageUrl}
                  alt={course.title}
                  sizes="80px"
                  compact
                />
              </div>
              <div className="min-w-0">
                <Link
                  href={`/courses/${course.slug}`}
                  className="block truncate font-medium after:absolute after:inset-0 hover:underline"
                >
                  {course.title}
                </Link>
                <p className="truncate text-xs text-muted-foreground">
                  {course.smallDesc}
                </p>
              </div>
            </div>
          </TableCell>
          <TableCell className={FROM_SM}>
            <LevelBadge level={course.level} />
          </TableCell>
          <TableCell className={FROM_MD}>
            <RatingBadge avg={course.reviewAvg} count={course.reviewCount} />
          </TableCell>
          <TableCell className={`${FROM_LG} tabular-nums`}>
            {course.lessonsCount}
          </TableCell>
          <TableCell className={`${FROM_LG} text-muted-foreground`}>
            {formatDuration(course.duration)}
          </TableCell>
          <TableCell className="text-right font-medium tabular-nums">
            {formatPrice(course.priceCents)}
          </TableCell>
        </TableRow>
      ))}
    </ListTable>
  );
}
