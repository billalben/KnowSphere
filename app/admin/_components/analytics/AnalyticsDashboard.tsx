import type { tAnalytics } from "@/app/data/admin/admin-get-analytics";
import { PageHeader } from "@/components/layout/PageHeader";

import { RangePicker } from "./RangePicker";
import { RecentCourses } from "./RecentCourses";
import { StatsGrid } from "./StatsGrid";
import { TopCourses } from "./TopCourses";
import { TrendChart } from "./TrendChart";

interface AnalyticsDashboardProps {
  data: tAnalytics;
}

export function AnalyticsDashboard({ data }: AnalyticsDashboardProps) {
  const { range, metrics } = data;

  return (
    <div className="space-y-4">
      <PageHeader title="Dashboard" actions={<RangePicker range={range} />} />

      <StatsGrid range={range} totals={data.totals} metrics={metrics} />

      {/* Two charts rather than two scales on one, which invites false comparisons. */}
      <div className="grid gap-4 xl:grid-cols-2">
        <TrendChart
          title="Enrollments per day"
          data={metrics.enrollments.daily}
          unit="count"
        />
        <TrendChart
          title="Revenue per day"
          data={metrics.revenue.daily}
          unit="cents"
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <TopCourses courses={data.topCourses} range={range} />
        <RecentCourses courses={data.recentCourses} />
      </div>
    </div>
  );
}
