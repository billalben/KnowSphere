import { adminGetAnalytics } from "@/app/data/admin/admin-get-analytics";
import { parseAnalyticsRange } from "@/lib/analytics-range";
import { readParam, type SearchParams } from "@/lib/list-params";

import { AnalyticsDashboard } from "./_components/analytics/AnalyticsDashboard";

export const metadata = { title: "Dashboard | KnowSphere Admin" };

export default async function AdminAnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const range = parseAnalyticsRange(readParam(await searchParams, "range"));
  const data = await adminGetAnalytics(range);

  return <AnalyticsDashboard data={data} />;
}
