import Link from "next/link";
import { BookOpenIcon } from "lucide-react";

import { adminGetUserEnrollments } from "@/app/data/admin/admin-get-user-enrollments";
import { CourseProgress } from "@/components/general/CourseProgress";
import { EmptyState } from "@/components/general/EmptyState";
import { ListCard, ListCards } from "@/components/list/ListCard";
import { ListPagination } from "@/components/list/ListPagination";
import { ListTable, type ListColumn } from "@/components/list/ListTable";
import { ViewSwitch } from "@/components/list/ViewSwitch";
import { Badge } from "@/components/ui/badge";
import { TableCell, TableRow } from "@/components/ui/table";
import { formatDate } from "@/lib/format/date";
import { formatPrice } from "@/lib/format/price";
import type { ListView } from "@/lib/list-preferences";

const FROM_SM = "hidden sm:table-cell";
const FROM_MD = "hidden text-right md:table-cell";

const COLUMNS: ListColumn[] = [
  { label: "Course" },
  { label: "Progress" },
  { label: "Status", className: FROM_SM },
  { label: "Price", className: FROM_MD },
  { label: "Enrolled", className: FROM_MD },
];

type Enrollment = Awaited<
  ReturnType<typeof adminGetUserEnrollments>
>["items"][number];

interface UserEnrollmentsProps {
  userId: string;
  page: number;
  view: ListView;
  pageSize: number;
}

export async function UserEnrollments({
  userId,
  page,
  view,
  pageSize,
}: UserEnrollmentsProps) {
  const enrollments = await adminGetUserEnrollments(userId, { page, pageSize });

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold tracking-tight">Enrollments</h2>
        {enrollments.total > 0 ? <ViewSwitch area="admin" view={view} /> : null}
      </div>

      {enrollments.total === 0 ? (
        <EmptyState
          icon={BookOpenIcon}
          title="No enrollments"
          description="Courses show up here once they enroll."
        />
      ) : view === "table" ? (
        <ListTable columns={COLUMNS}>
          {enrollments.items.map((enrollment) => (
            <TableRow key={enrollment.id}>
              <TableCell className="max-w-44 sm:max-w-xs">
                <CourseLink enrollment={enrollment} />
              </TableCell>
              <TableCell>
                <CourseProgress
                  completed={enrollment.completedCount}
                  total={enrollment.lessonsCount}
                  className="w-32 md:w-40"
                />
              </TableCell>
              <TableCell className={FROM_SM}>
                <StatusBadge enrollment={enrollment} />
              </TableCell>
              <TableCell className={`${FROM_MD} tabular-nums`}>
                {formatPrice(enrollment.amount)}
              </TableCell>
              <TableCell className={`${FROM_MD} text-muted-foreground`}>
                {formatDate(enrollment.createdAt)}
              </TableCell>
            </TableRow>
          ))}
        </ListTable>
      ) : (
        <ListCards>
          {enrollments.items.map((enrollment) => (
            <ListCard
              key={enrollment.id}
              titleAs="h3"
              title={<CourseLink enrollment={enrollment} />}
              footer={
                <>
                  <span>{formatPrice(enrollment.amount)}</span>
                  <span>Enrolled {formatDate(enrollment.createdAt)}</span>
                </>
              }
            >
              <StatusBadge enrollment={enrollment} />
              <CourseProgress
                completed={enrollment.completedCount}
                total={enrollment.lessonsCount}
              />
            </ListCard>
          ))}
        </ListCards>
      )}

      <ListPagination
        page={enrollments.page}
        pageSize={enrollments.pageSize}
        total={enrollments.total}
        noun={["enrollment", "enrollments"]}
      />
    </section>
  );
}

function CourseLink({ enrollment }: { enrollment: Enrollment }) {
  return (
    <Link
      href={`/admin/courses/${enrollment.course.id}/edit`}
      className="block truncate font-medium hover:underline"
    >
      {enrollment.course.title}
    </Link>
  );
}

function StatusBadge({ enrollment }: { enrollment: Enrollment }) {
  return (
    <Badge variant={enrollment.status === "Active" ? "secondary" : "outline"}>
      {enrollment.status}
    </Badge>
  );
}
