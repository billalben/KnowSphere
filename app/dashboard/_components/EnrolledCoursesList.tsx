import Link from "next/link";

import type { tEnrolledCourse } from "@/app/data/user/get-my-enrolled-courses";
import { CourseImage } from "@/components/general/CourseImage";
import { CourseProgress } from "@/components/general/CourseProgress";
import { ListPagination } from "@/components/list/ListPagination";
import { ListTable, type ListColumn } from "@/components/list/ListTable";
import { buttonVariants } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import { formatDate } from "@/lib/format/date";
import { formatDuration } from "@/lib/format/duration";
import { formatEnumLabel } from "@/lib/format/enum-label";
import type { ListView } from "@/lib/list-preferences";
import type { Page } from "@/lib/pagination";

import { getCourseAction } from "../_lib/enrolled-course";
import { EnrolledCourseCard } from "./EnrolledCourseCard";

const FROM_SM = "hidden sm:table-cell";
const FROM_LG = "hidden text-right lg:table-cell";

const COLUMNS: ListColumn[] = [
  { label: "Course" },
  { label: "Progress", className: FROM_SM },
  { label: "Last activity", className: FROM_LG },
  { label: "Actions", className: "w-32", isLabelHidden: true },
];

interface EnrolledCoursesListProps {
  courses: Page<tEnrolledCourse>;
  view: ListView;
  emptyText: string;
  /** Id of the section the list is in. */
  anchor: string;
}

export function EnrolledCoursesList({
  courses,
  view,
  emptyText,
  anchor,
}: EnrolledCoursesListProps) {
  if (courses.total === 0) {
    return (
      <p className="rounded-xl border border-dashed px-4 py-10 text-center text-sm text-muted-foreground">
        {emptyText}
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {view === "table" ? (
        <ListTable columns={COLUMNS}>
          {courses.items.map((course) => (
            <CourseRow key={course.enrollmentId} course={course} />
          ))}
        </ListTable>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {courses.items.map((course) => (
            <EnrolledCourseCard key={course.enrollmentId} course={course} />
          ))}
        </div>
      )}

      <ListPagination
        page={courses.page}
        pageSize={courses.pageSize}
        total={courses.total}
        noun={["course", "courses"]}
        anchor={anchor}
      />
    </div>
  );
}

function CourseRow({ course }: { course: tEnrolledCourse }) {
  const action = getCourseAction(course);

  return (
    <TableRow>
      <TableCell className="max-w-44 sm:max-w-xs">
        <div className="flex items-center gap-3">
          <div className="relative hidden h-10 w-16 shrink-0 overflow-hidden rounded-md bg-muted sm:block">
            <CourseImage
              imageUrl={course.imageUrl}
              alt={course.title}
              sizes="64px"
              compact
            />
          </div>
          <div className="min-w-0 space-y-1">
            <Link
              href={`/dashboard/courses/${course.slug}`}
              className="block truncate font-medium hover:underline"
            >
              {course.title}
            </Link>
            <p className="hidden truncate text-xs text-muted-foreground sm:block">
              {formatEnumLabel(course.level)}, {formatDuration(course.duration)}
            </p>
            <CourseProgress
              completed={course.completedCount}
              total={course.lessonsCount}
              className="sm:hidden"
            />
          </div>
        </div>
      </TableCell>
      <TableCell className={FROM_SM}>
        <CourseProgress
          completed={course.completedCount}
          total={course.lessonsCount}
          className="w-36 lg:w-44"
        />
      </TableCell>
      <TableCell className={`${FROM_LG} text-muted-foreground`}>
        {formatDate(course.lastActivityAt)}
      </TableCell>
      <TableCell className="text-right">
        <Link
          href={action.href}
          aria-label={`${action.label}: ${course.title}`}
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          {action.label}
        </Link>
      </TableCell>
    </TableRow>
  );
}
