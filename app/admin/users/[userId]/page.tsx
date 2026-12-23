import Link from "next/link";
import { BookOpenIcon } from "lucide-react";

import { adminGetUser } from "@/app/data/admin/admin-get-user";
import { requireAdminView } from "@/app/data/admin/require-admin";
import { CourseProgress } from "@/components/general/CourseProgress";
import { EmptyState } from "@/components/general/EmptyState";
import { UserAvatar } from "@/components/general/UserAvatar";
import { PageHeader } from "@/components/layout/PageHeader";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { isDemoRole } from "@/lib/demo/roles";
import { formatDate } from "@/lib/format/date";
import { formatPrice } from "@/lib/format/price";

import { UserBadges } from "../_components/UserBadges";
import { UserActions } from "./_components/UserActions";

export const metadata = { title: "User | KnowSphere Admin" };

export default async function UserPage({
  params,
}: {
  params: Promise<{ userId: string }>;
}) {
  const { userId } = await params;
  const session = await requireAdminView();
  const user = await adminGetUser(userId);
  const name = user.name || user.email;
  const isSelf = user.id === session.user.id;

  const paidCents = user.enrollments
    .filter((enrollment) => enrollment.status === "Active")
    .reduce((sum, enrollment) => sum + enrollment.amount, 0);
  const facts = [
    { label: "Joined", value: formatDate(user.createdAt) },
    { label: "Paid", value: paidCents ? formatPrice(paidCents) : "$0.00" },
    { label: "Certificates", value: user._count.certificates },
    { label: "Reviews", value: user._count.courseReviews },
    { label: "Comments", value: user._count.lessonComments },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        parents={[{ label: "Users", href: "/admin/users" }]}
        current={name}
        title={
          <span className="flex items-center gap-3">
            <UserAvatar name={name} image={user.image} size="lg" />
            {name}
          </span>
        }
        actions={
          isSelf ? (
            <p className="text-sm text-muted-foreground">This is you</p>
          ) : isDemoRole(user.role) ? (
            <p className="text-sm text-muted-foreground">
              Shared demo account, can&apos;t be changed
            </p>
          ) : (
            <UserActions
              userId={user.id}
              name={name}
              isAdmin={user.role === "admin"}
              isBanned={!!user.banned}
            />
          )
        }
      />

      <div className="flex flex-wrap items-center gap-3 text-sm">
        <span className="break-all text-muted-foreground">{user.email}</span>
        <UserBadges role={user.role} banned={user.banned} />
      </div>

      {user.banned ? (
        <p className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm">
          <strong className="font-medium">
            {user.banExpires
              ? `Banned until ${formatDate(user.banExpires)}.`
              : "Banned until an admin lifts it."}
          </strong>{" "}
          {user.banReason}
        </p>
      ) : null}

      <dl className="grid grid-cols-2 gap-x-6 gap-y-4 rounded-xl border bg-card p-4 sm:grid-cols-5 sm:p-5">
        {facts.map((fact) => (
          <div key={fact.label}>
            <dt className="text-sm text-muted-foreground">{fact.label}</dt>
            <dd className="font-semibold tabular-nums">{fact.value}</dd>
          </div>
        ))}
      </dl>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold tracking-tight">Enrollments</h2>
        {user.enrollments.length === 0 ? (
          <EmptyState
            icon={BookOpenIcon}
            title="No enrollments"
            description="Courses show up here once they enroll."
          />
        ) : (
          <div className="overflow-hidden rounded-xl border">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead className="px-4">Course</TableHead>
                  <TableHead>Progress</TableHead>
                  <TableHead className="hidden sm:table-cell">Status</TableHead>
                  <TableHead className="hidden text-right md:table-cell">
                    Price
                  </TableHead>
                  <TableHead className="hidden px-4 text-right md:table-cell">
                    Enrolled
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {user.enrollments.map((enrollment) => (
                  <TableRow key={enrollment.id}>
                    <TableCell className="max-w-44 px-4 sm:max-w-xs">
                      <Link
                        href={`/admin/courses/${enrollment.course.id}/edit`}
                        className="block truncate font-medium hover:underline"
                      >
                        {enrollment.course.title}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <CourseProgress
                        completed={enrollment.completedCount}
                        total={enrollment.lessonsCount}
                        className="w-32 md:w-40"
                      />
                    </TableCell>
                    <TableCell className="hidden sm:table-cell">
                      <Badge
                        variant={
                          enrollment.status === "Active"
                            ? "secondary"
                            : "outline"
                        }
                      >
                        {enrollment.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden text-right tabular-nums md:table-cell">
                      {formatPrice(enrollment.amount)}
                    </TableCell>
                    <TableCell className="hidden px-4 text-right text-muted-foreground md:table-cell">
                      {formatDate(enrollment.createdAt)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </section>
    </div>
  );
}
