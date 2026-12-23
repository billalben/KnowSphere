interface LearningStatsProps {
  stats: { label: string; value: number }[];
}

export function LearningStats({ stats }: LearningStatsProps) {
  return (
    <dl className="grid grid-cols-3 divide-x rounded-xl border bg-card">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="flex flex-col-reverse justify-end px-4 py-3 md:px-6 md:py-4"
        >
          <dt className="text-xs text-muted-foreground sm:text-sm">
            {stat.label}
          </dt>
          <dd className="text-xl font-semibold tabular-nums md:text-2xl">
            {stat.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
