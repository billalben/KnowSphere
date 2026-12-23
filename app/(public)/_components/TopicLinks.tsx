import Link from "next/link";

import type { tCourseCategory } from "@/app/data/course/get-course-categories";

interface TopicLinksProps {
  categories: tCourseCategory[];
}

export function TopicLinks({ categories }: TopicLinksProps) {
  if (categories.length === 0) return null;

  return (
    <section className="space-y-8">
      <h2 className="text-2xl font-bold tracking-tight md:text-3xl">
        Pick a topic
      </h2>

      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category) => (
          <li key={category.id}>
            <Link
              href={`/courses?category=${category.slug}`}
              className="flex min-h-16 items-center justify-between gap-4 rounded-xl border border-border bg-card px-5 py-4 transition-colors outline-none hover:border-primary/50 hover:bg-primary/5 focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              <span className="font-medium">{category.name}</span>
              <span className="text-sm text-muted-foreground tabular-nums">
                {category.coursesCount}{" "}
                {category.coursesCount === 1 ? "course" : "courses"}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
