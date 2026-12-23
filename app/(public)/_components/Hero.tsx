import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";

import type { tCourse } from "@/app/data/course/get-all-courses";
import type { tCatalogStats } from "@/app/data/course/get-catalog-stats";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { HeroPreview } from "./HeroPreview";

interface HeroProps {
  isAuthenticated: boolean;
  stats: tCatalogStats;
  course: tCourse | null;
}

/** The rings from the generated course covers, used as the page backdrop. */
function Rings() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 1200 1200"
      className="absolute top-1/2 left-1/2 size-[75rem] -translate-x-1/2 -translate-y-1/2 text-primary lg:left-[74%]"
      fill="none"
      stroke="currentColor"
    >
      {[170, 260, 350, 440, 530, 596].map((radius, index) => (
        <circle
          key={radius}
          cx={600}
          cy={600}
          r={radius}
          strokeWidth={1.5}
          strokeOpacity={0.3 - index * 0.045}
        />
      ))}
    </svg>
  );
}

export function Hero({ isAuthenticated, stats, course }: HeroProps) {
  const facts = [
    { label: "courses", value: stats.courses },
    { label: "lessons", value: stats.lessons },
    { label: "learners", value: stats.learners },
  ];

  return (
    <section className="relative">
      {/* Wider than <main>, so the backdrop reaches both screen edges. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-1/2 -z-10 w-screen -translate-x-1/2 overflow-hidden border-b border-border bg-linear-to-b from-primary/10 to-primary/3"
      >
        {/* Fades out behind the text so the lines never cross the text. */}
        <div className="absolute inset-0 mask-[linear-gradient(to_bottom,transparent_50%,black_65%)] lg:mask-[linear-gradient(to_right,transparent_45%,black_62%)]">
          <Rings />
        </div>
      </div>

      <div className="grid items-center gap-14 pt-28 pb-16 lg:min-h-[44rem] lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:pt-32 lg:pb-24">
        <div className="space-y-8">
          <h1 className="max-w-xl text-4xl leading-[1.08] font-bold tracking-tight text-balance sm:text-5xl xl:text-6xl">
            Learn a skill you can{" "}
            <span className="text-primary">use this week</span>
          </h1>

          <p className="max-w-lg text-base leading-relaxed text-muted-foreground md:text-lg">
            Short video courses with a quiz after the lesson, a place to ask
            questions, and a certificate when you finish.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/courses"
              className={cn(buttonVariants({ size: "lg" }), "h-11 px-5")}
            >
              Browse courses
              <ArrowRightIcon />
            </Link>
            <Link
              href={isAuthenticated ? "/dashboard" : "/login"}
              className={cn(
                buttonVariants({ size: "lg", variant: "outline" }),
                "h-11 px-5",
              )}
            >
              {isAuthenticated ? "My learning" : "Sign in"}
            </Link>
          </div>

          {stats.courses > 0 ? (
            <dl className="flex flex-wrap gap-x-10 gap-y-4 pt-2">
              {facts.map((fact) => (
                <div key={fact.label} className="flex flex-col-reverse">
                  <dt className="text-sm text-muted-foreground">
                    {fact.label}
                  </dt>
                  <dd className="text-2xl font-semibold tracking-tight tabular-nums">
                    {fact.value.toLocaleString("en-US")}
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}
        </div>

        <HeroPreview course={course} />
      </div>
    </section>
  );
}
