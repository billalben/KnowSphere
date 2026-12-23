import {
  AwardIcon,
  DollarSignIcon,
  GraduationCapIcon,
  UsersIcon,
} from "lucide-react";

import type { tAnalytics } from "@/app/data/admin/admin-get-analytics";

import { StatCard } from "./StatCard";

const numberFormatter = new Intl.NumberFormat("en-US");
const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const formatCount = (value: number) => numberFormatter.format(value);
const formatCents = (value: number) => currencyFormatter.format(value / 100);

type StatsGridProps = Pick<tAnalytics, "range" | "totals" | "metrics">;

export function StatsGrid({ range, totals, metrics }: StatsGridProps) {
  const cards = [
    {
      icon: DollarSignIcon,
      label: "Revenue",
      metric: metrics.revenue,
      total: totals.revenueCents,
      format: formatCents,
    },
    {
      icon: GraduationCapIcon,
      label: "Enrollments",
      metric: metrics.enrollments,
      total: totals.enrollments,
      format: formatCount,
    },
    {
      icon: UsersIcon,
      label: "New users",
      metric: metrics.users,
      total: totals.users,
      format: formatCount,
    },
    {
      icon: AwardIcon,
      label: "Certificates",
      metric: metrics.certificates,
      total: totals.certificates,
      format: formatCount,
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {cards.map(({ icon, label, metric, total, format }) => (
        <StatCard
          key={label}
          icon={icon}
          label={label}
          value={format(metric.current)}
          total={`${format(total)} all time`}
          current={metric.current}
          previous={metric.previous}
          range={range}
          format={format}
        />
      ))}
    </div>
  );
}
