import Link from "next/link";
import { BookOpenIcon } from "lucide-react";

import {
  adminGetCourses,
  type tAdminCourse,
} from "@/app/data/admin/admin-get-courses";
import { CourseImage } from "@/components/general/CourseImage";
import { CourseStatusBadge } from "@/components/general/CourseStatusBadge";
import { EmptyState } from "@/components/general/EmptyState";
import { ListCard, ListCards } from "@/components/list/ListCard";
import { ListPagination } from "@/components/list/ListPagination";
import { ListTable, type ListColumn } from "@/components/list/ListTable";
import { buttonVariants } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import { formatDate } from "@/lib/format/date";
import { formatPrice } from "@/lib/format/price";
import { readPage, readParam, type SearchParams } from "@/lib/list-params";
import type { ListView } from "@/lib/list-preferences";

import { CourseRowActions } from "./CourseRowActions";

const FROM_SM = "hidden sm:table-cell";
const FROM_MD = "hidden text-right md:table-cell";
const FROM_LG = "hidden text-right lg:table-cell";

const COLUMNS: ListColumn[] = [
  { label: "Course" },
  { label: "Status", className: FROM_SM },
  { label: "Price", className: FROM_MD },
  { label: "Learners", className: FROM_MD },
  { label: "Updated", className: FROM_LG },
  { label: "Actions", className: "w-12", isLabelHidden: true },
];

interface CoursesListProps {
  searchParams: SearchParams;
  view: ListView;
  pageSize: number;
}

export async function CoursesList({
  searchParams,
  view,
  pageSize,
}: CoursesListProps) {
  const q = readParam(searchParams, "q");
  const status = readParam(searchParams, "status");
  const courses = await adminGetCourses({
    q,
    status,
    page: readPage(searchParams),
    pageSize,
  });

  if (courses.total === 0) {
    return q || status ? (
      <EmptyState
        icon={BookOpenIcon}
        title="No courses found"
        description="Try another title or status."
      />
    ) : (
      <EmptyState
        fill
        icon={BookOpenIcon}
        title="No courses yet"
        description="Create your first course to get started."
        action={
          <Link href="/admin/courses/new" className={buttonVariants()}>
            New course
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      {view === "table" ? (
        <ListTable columns={COLUMNS}>
          {courses.items.map((course) => (
            <TableRow key={course.id}>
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
                  <div className="min-w-0 space-y-1">
                    <CourseLink course={course} />
                    <p className="hidden truncate text-xs text-muted-foreground sm:block">
                      {categoryNames(course)}
                    </p>
                    <div className="sm:hidden">
                      <CourseStatusBadge status={course.status} />
                    </div>
                  </div>
                </div>
              </TableCell>
              <TableCell className={FROM_SM}>
                <CourseStatusBadge status={course.status} />
              </TableCell>
              <TableCell className={`${FROM_MD} tabular-nums`}>
                {formatPrice(course.priceCents)}
              </TableCell>
              <TableCell className={`${FROM_MD} tabular-nums`}>
                {course._count.enrollment}
              </TableCell>
              <TableCell className={`${FROM_LG} text-muted-foreground`}>
                {formatDate(course.updatedAt)}
              </TableCell>
              <TableCell className="text-right">
                <CourseRowActions course={course} />
              </TableCell>
            </TableRow>
          ))}
        </ListTable>
      ) : (
        <ListCards>
          {courses.items.map((course) => (
            <ListCard
              key={course.id}
              cover={
                <CourseImage
                  imageUrl={course.imageUrl}
                  alt={course.title}
                  sizes="(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw"
                />
              }
              title={<CourseLink course={course} />}
              subtitle={categoryNames(course)}
              menu={<CourseRowActions course={course} />}
              footer={
                <>
                  <span>
                    {course._count.enrollment}{" "}
                    {course._count.enrollment === 1 ? "learner" : "learners"}
                  </span>
                  <span>Updated {formatDate(course.updatedAt)}</span>
                </>
              }
            >
              <div className="flex items-center justify-between gap-3">
                <CourseStatusBadge status={course.status} />
                <span className="text-sm font-medium tabular-nums">
                  {formatPrice(course.priceCents)}
                </span>
              </div>
            </ListCard>
          ))}
        </ListCards>
      )}

      <ListPagination
        page={courses.page}
        pageSize={courses.pageSize}
        total={courses.total}
        noun={["course", "courses"]}
      />
    </div>
  );
}

function CourseLink({ course }: { course: tAdminCourse }) {
  return (
    <Link
      href={`/admin/courses/${course.id}/edit`}
      className="block truncate font-medium hover:underline"
    >
      {course.title}
    </Link>
  );
}

function categoryNames(course: tAdminCourse) {
  return course.categories.map((c) => c.name).join(", ") || "No category";
}
