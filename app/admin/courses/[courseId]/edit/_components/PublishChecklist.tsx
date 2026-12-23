import { CheckCircle2Icon, CircleIcon } from "lucide-react";

import type { tAdminGetCourse } from "@/app/data/admin/admin-get-course";
import { cn } from "@/lib/utils";

/** An empty rich text document is still JSON, so look for actual text. */
function hasText(description: string | null): boolean {
  return !!description && /"text":"[^"]*\S[^"]*"/.test(description);
}

export function PublishChecklist({ course }: { course: tAdminGetCourse }) {
  const items = [
    {
      isDone: course.courseChapters.some((c) => c.lessons.length > 0),
      label: "At least one lesson",
    },
    { isDone: hasText(course.description), label: "Description" },
    {
      isDone: !!course.fileKey,
      label: "Cover image",
      hint: "A generated cover is shown until you add one",
    },
  ];
  const missing = items.filter((item) => !item.isDone).length;

  return (
    <section
      aria-labelledby="publish-checklist"
      className="mb-4 rounded-xl border bg-card p-4"
    >
      <h2 id="publish-checklist" className="text-sm font-semibold">
        {missing === 0
          ? "Everything is in place"
          : course.status === "PUBLISHED"
            ? "Still missing from this published course"
            : "Before you publish"}
      </h2>
      <ul className="mt-3 flex flex-col gap-x-6 gap-y-2 text-sm sm:flex-row sm:flex-wrap">
        {items.map(({ isDone, label, hint }) => (
          <li key={label} className="flex items-start gap-2">
            {isDone ? (
              <CheckCircle2Icon
                className="mt-0.5 size-4 shrink-0 text-success"
                aria-label="Done"
              />
            ) : (
              <CircleIcon
                className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                aria-label="Missing"
              />
            )}
            <span className={cn(isDone && "text-muted-foreground")}>
              {label}
              {!isDone && hint ? (
                <span className="block text-xs text-muted-foreground">
                  {hint}
                </span>
              ) : null}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
