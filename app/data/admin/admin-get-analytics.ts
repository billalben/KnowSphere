import "server-only";

import type { AnalyticsRange } from "@/lib/analytics-range";
import prisma from "@/lib/prisma";
import { getDownloadUrls } from "@/lib/s3/get-download-url";
import { requireAdminView } from "./require-admin";

export type tAnalyticsPoint = {
  /** YYYY-MM-DD, in UTC. */
  date: string;
  value: number;
};

export type tAnalyticsMetric = {
  current: number;
  previous: number;
  daily: tAnalyticsPoint[];
};

type DayRow = { day: string; value: number };
type EnrollmentDayRow = { day: string; enrollments: number; revenue: number };

const DAY_IN_MS = 24 * 60 * 60 * 1000;

function isoDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/**
 * Splits rows covering two back-to-back periods into the current period, with
 * a point for every day, and the total of the one before it.
 */
function buildMetric(rows: DayRow[], days: string[]): tAnalyticsMetric {
  const byDay = new Map(rows.map((row) => [row.day, row.value]));
  const daily = days.map((date) => ({ date, value: byDay.get(date) ?? 0 }));
  const current = daily.reduce((sum, point) => sum + point.value, 0);
  const previous = rows
    .filter((row) => row.day < days[0])
    .reduce((sum, row) => sum + row.value, 0);

  return { current, previous, daily };
}

export async function adminGetAnalytics(range: AnalyticsRange) {
  await requireAdminView();

  const today = new Date(`${isoDay(new Date())}T00:00:00.000Z`).getTime();
  // Both periods include their first day; the current one ends today.
  const start = new Date(today - (range - 1) * DAY_IN_MS);
  const previousStart = new Date(start.getTime() - range * DAY_IN_MS);
  const days = Array.from({ length: range }, (_, index) =>
    isoDay(new Date(start.getTime() + index * DAY_IN_MS)),
  );

  const [
    totalUsers,
    activeEnrollments,
    revenueAggregate,
    totalCertificates,
    userRows,
    enrollmentRows,
    certificateRows,
    topRows,
    recentCourses,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.enrollment.count({ where: { status: "Active" } }),
    prisma.enrollment.aggregate({
      _sum: { amount: true },
      where: { status: "Active" },
    }),
    prisma.certificate.count(),
    // Grouped per day in Postgres, so only a few rows travel per metric.
    prisma.$queryRaw<DayRow[]>`
      SELECT to_char("createdAt", 'YYYY-MM-DD') AS day, count(*)::int AS value
      FROM "user"
      WHERE "createdAt" >= ${previousStart}
      GROUP BY 1
    `,
    prisma.$queryRaw<EnrollmentDayRow[]>`
      SELECT to_char("createdAt", 'YYYY-MM-DD') AS day,
             count(*)::int AS enrollments,
             COALESCE(SUM(amount), 0)::int AS revenue
      FROM "Enrollment"
      WHERE "createdAt" >= ${previousStart} AND status = 'Active'
      GROUP BY 1
    `,
    prisma.$queryRaw<DayRow[]>`
      SELECT to_char("issuedAt", 'YYYY-MM-DD') AS day, count(*)::int AS value
      FROM certificate
      WHERE "issuedAt" >= ${previousStart}
      GROUP BY 1
    `,
    prisma.enrollment.groupBy({
      by: ["courseId"],
      where: { status: "Active", createdAt: { gte: start } },
      _count: { _all: true },
      _sum: { amount: true },
      orderBy: [{ _count: { courseId: "desc" } }, { courseId: "asc" }],
      take: 5,
    }),
    prisma.course.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        title: true,
        fileKey: true,
        status: true,
        createdAt: true,
      },
    }),
  ]);

  const [topTitles, recentImageUrls] = await Promise.all([
    prisma.course.findMany({
      where: { id: { in: topRows.map((row) => row.courseId) } },
      select: { id: true, title: true },
    }),
    getDownloadUrls(recentCourses.map((course) => course.fileKey)),
  ]);
  const titleById = new Map(topTitles.map(({ id, title }) => [id, title]));

  return {
    range,
    totals: {
      users: totalUsers,
      enrollments: activeEnrollments,
      revenueCents: revenueAggregate._sum.amount ?? 0,
      certificates: totalCertificates,
    },
    metrics: {
      users: buildMetric(userRows, days),
      enrollments: buildMetric(
        enrollmentRows.map(({ day, enrollments }) => ({
          day,
          value: enrollments,
        })),
        days,
      ),
      revenue: buildMetric(
        enrollmentRows.map(({ day, revenue }) => ({ day, value: revenue })),
        days,
      ),
      certificates: buildMetric(certificateRows, days),
    },
    topCourses: topRows.map((row) => ({
      id: row.courseId,
      title: titleById.get(row.courseId) ?? "Deleted course",
      enrollments: row._count._all,
      revenueCents: row._sum.amount ?? 0,
    })),
    recentCourses: recentCourses.map((course, i) => ({
      id: course.id,
      title: course.title,
      status: course.status,
      createdAt: course.createdAt,
      imageUrl: recentImageUrls[i],
    })),
  };
}

export type tAnalytics = Awaited<ReturnType<typeof adminGetAnalytics>>;
