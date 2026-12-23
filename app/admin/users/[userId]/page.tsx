import { adminGetUser } from "@/app/data/admin/admin-get-user";
import { requireAdminView } from "@/app/data/admin/require-admin";
import { UserAvatar } from "@/components/general/UserAvatar";
import { PageHeader } from "@/components/layout/PageHeader";
import { isDemoRole } from "@/lib/demo/roles";
import { formatDate } from "@/lib/format/date";
import { formatPrice } from "@/lib/format/price";
import { readPage, type SearchParams } from "@/lib/list-params";
import { readListPreferences } from "@/lib/read-list-preferences";

import { UserBadges } from "../_components/UserBadges";
import { UserActions } from "./_components/UserActions";
import { UserEnrollments } from "./_components/UserEnrollments";

export const metadata = { title: "User" };

export default async function UserPage({
  params,
  searchParams,
}: {
  params: Promise<{ userId: string }>;
  searchParams: Promise<SearchParams>;
}) {
  const [{ userId }, query, { view, pageSize }] = await Promise.all([
    params,
    searchParams,
    readListPreferences("admin"),
  ]);
  const session = await requireAdminView();
  const user = await adminGetUser(userId);
  const name = user.name || user.email;
  const isSelf = user.id === session.user.id;

  const facts = [
    { label: "Joined", value: formatDate(user.createdAt) },
    { label: "Paid", value: user.paidCents ? formatPrice(user.paidCents) : "$0.00" },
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

      <UserEnrollments
        userId={user.id}
        page={readPage(query)}
        view={view}
        pageSize={pageSize}
      />
    </div>
  );
}
