import Link from "next/link";
import { BookOpenIcon } from "lucide-react";

import { adminGetCourses } from "@/app/data/admin/admin-get-courses";
import { CourseImage } from "@/components/general/CourseImage";
import { CourseStatusBadge } from "@/components/general/CourseStatusBadge";
import { EmptyState } from "@/components/general/EmptyState";
import { buttonVariants } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate } from "@/lib/format/date";
import { formatPrice } from "@/lib/format/price";
import { readPage, readParam, type SearchParams } from "@/lib/list-params";

import { ListPagination } from "../../_components/ListPagination";
import { CourseRowActions } from "./CourseRowActions";

export async function CoursesTable({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const q = readParam(searchParams, "q");
  const status = readParam(searchParams, "status");
  const courses = await adminGetCourses({
    q,
    status,
    page: readPage(searchParams),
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
    <div className="space-y-3">
      <div className="overflow-hidden rounded-xl border">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead className="px-4">Course</TableHead>
              <TableHead className="hidden sm:table-cell">Status</TableHead>
              <TableHead className="hidden text-right md:table-cell">
                Price
              </TableHead>
              <TableHead className="hidden text-right md:table-cell">
                Learners
              </TableHead>
              <TableHead className="hidden text-right lg:table-cell">
                Updated
              </TableHead>
              <TableHead className="w-12 pr-3">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {courses.items.map((course) => (
              <TableRow key={course.id}>
                <TableCell className="max-w-56 px-4 py-3 sm:max-w-sm">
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
                        href={`/admin/courses/${course.id}/edit`}
                        className="block truncate font-medium hover:underline"
                      >
                        {course.title}
                      </Link>
                      <p className="hidden truncate text-xs text-muted-foreground sm:block">
                        {course.categories.map((c) => c.name).join(", ") ||
                          "No category"}
                      </p>
                      <div className="sm:hidden">
                        <CourseStatusBadge status={course.status} />
                      </div>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="hidden sm:table-cell">
                  <CourseStatusBadge status={course.status} />
                </TableCell>
                <TableCell className="hidden text-right tabular-nums md:table-cell">
                  {formatPrice(course.priceCents)}
                </TableCell>
                <TableCell className="hidden text-right tabular-nums md:table-cell">
                  {course._count.enrollment}
                </TableCell>
                <TableCell className="hidden text-right text-muted-foreground lg:table-cell">
                  {formatDate(course.updatedAt)}
                </TableCell>
                <TableCell className="pr-3 text-right">
                  <CourseRowActions course={course} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ListPagination
        basePath="/admin/courses"
        searchParams={searchParams}
        page={courses.page}
        pageSize={courses.pageSize}
        total={courses.total}
        noun={["course", "courses"]}
      />
    </div>
  );
}
