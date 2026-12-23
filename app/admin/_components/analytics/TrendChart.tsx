"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

import type { tAnalyticsPoint } from "@/app/data/admin/admin-get-analytics";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { formatDate } from "@/lib/format/date";

interface TrendChartProps {
  title: string;
  data: tAnalyticsPoint[];
  unit: "count" | "cents";
}

const config = {
  value: { label: "Value", color: "var(--chart-1)" },
} satisfies ChartConfig;

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});
const compactCurrency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
});

/** Days are counted in UTC, so they are labelled in UTC too. */
function formatDay(value: unknown): string {
  return formatDate(new Date(String(value)), {
    year: undefined,
    timeZone: "UTC",
  });
}

export function TrendChart({ title, data, unit }: TrendChartProps) {
  const isEmpty = data.every((point) => point.value === 0);
  const formatValue = (value: number) =>
    unit === "cents" ? currency.format(value / 100) : value.toLocaleString();

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {isEmpty ? (
          <p className="flex h-60 items-center justify-center text-sm text-muted-foreground">
            Nothing in this period.
          </p>
        ) : (
          <ChartContainer config={config} className="aspect-auto! h-60 w-full">
            <BarChart
              data={data}
              margin={{ top: 8, right: 0, bottom: 0, left: 0 }}
              barCategoryGap={data.length > 30 ? 1 : "20%"}
            >
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="date"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                minTickGap={32}
                tickFormatter={formatDay}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tickMargin={4}
                width={40}
                allowDecimals={false}
                tickFormatter={(value: number) =>
                  unit === "cents"
                    ? compactCurrency.format(value / 100)
                    : String(value)
                }
              />
              <ChartTooltip
                content={
                  <ChartTooltipContent
                    hideIndicator
                    labelFormatter={formatDay}
                    formatter={(value) => (
                      <span className="font-medium tabular-nums text-foreground">
                        {formatValue(Number(value))}
                      </span>
                    )}
                  />
                }
              />
              <Bar
                dataKey="value"
                fill="var(--color-value)"
                radius={[4, 4, 0, 0]}
                maxBarSize={24}
                isAnimationActive={false}
              />
            </BarChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  );
}
