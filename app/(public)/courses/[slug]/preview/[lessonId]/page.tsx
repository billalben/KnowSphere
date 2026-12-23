import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeftIcon, PlayCircleIcon } from "lucide-react";

import { getPreviewLesson } from "@/app/data/course/get-preview-lesson";
import { parseRichText } from "@/components/rich-text-editor/parse-rich-text";
import { RenderDescription } from "@/components/rich-text-editor/RenderDescription";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatPrice } from "@/lib/format/price";

interface PreviewPageProps {
  params: Promise<{ slug: string; lessonId: string }>;
}

export async function generateMetadata({
  params,
}: PreviewPageProps): Promise<Metadata> {
  const lesson = await getPreviewLesson(await params);
  return {
    title: `${lesson.title} (free preview) | KnowSphere`,
    description: `A free lesson from ${lesson.course.title}.`,
  };
}

export default async function LessonPreviewPage({ params }: PreviewPageProps) {
  const { title, description, videoUrl, course, totalLessons, otherPreviews } =
    await getPreviewLesson(await params);
  const parsed = parseRichText(description);
  const courseHref = `/courses/${course.slug}`;

  return (
    <div className="pt-24 pb-16 lg:pt-28">
      <Link
        href={courseHref}
        className="inline-flex min-h-11 items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ChevronLeftIcon className="size-4" aria-hidden />
        {course.title}
      </Link>

      <div className="mt-4 grid grid-cols-1 gap-8 lg:grid-cols-10 lg:gap-12">
        <div className="min-w-0 space-y-6 lg:col-span-7">
          {videoUrl ? (
            <div className="overflow-hidden rounded-xl border bg-black">
              <video
                src={videoUrl}
                title={title}
                controls
                playsInline
                preload="metadata"
                className="aspect-video w-full"
              >
                Your browser does not support the video tag.
              </video>
            </div>
          ) : null}

          <div className="space-y-3">
            <Badge variant="secondary">Free preview</Badge>
            <h1 className="text-2xl leading-tight font-bold tracking-tight text-balance md:text-3xl">
              {title}
            </h1>
          </div>

          {parsed ? <RenderDescription json={parsed} /> : null}
        </div>

        <aside className="space-y-6 lg:sticky lg:top-24 lg:col-span-3 lg:self-start">
          <Card className="gap-4 p-5">
            <div className="space-y-1">
              <p className="font-semibold">Like it so far?</p>
              <p className="text-sm text-muted-foreground">
                The full course has {totalLessons}{" "}
                {totalLessons === 1 ? "lesson" : "lessons"}, quizzes and a
                certificate.
              </p>
            </div>
            <Link
              href={courseHref}
              className={buttonVariants({ size: "lg", className: "w-full" })}
            >
              {course.priceCents
                ? `See the course, ${formatPrice(course.priceCents)}`
                : "See the free course"}
            </Link>
          </Card>

          {otherPreviews.length > 0 ? (
            <section className="space-y-2">
              <h2 className="text-sm font-semibold">More free lessons</h2>
              <ul>
                {otherPreviews.map((preview) => (
                  <li key={preview.id}>
                    <Link
                      href={`${courseHref}/preview/${preview.id}`}
                      className="flex min-h-11 items-center gap-2 text-sm hover:text-primary"
                    >
                      <PlayCircleIcon
                        className="size-4 shrink-0 text-muted-foreground"
                        aria-hidden
                      />
                      {preview.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
