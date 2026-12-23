"use client";

import { useRouter } from "next/navigation";
import { AwardIcon, Loader2Icon } from "lucide-react";

import { Button } from "@/components/ui/button";

import { useLessonCompletion } from "./LessonCompletion";

/** Completes the last open lesson, then shows the certificate or the course. */
export function FinishCourseButton({ courseSlug }: { courseSlug: string }) {
  const router = useRouter();
  const { completed, isPending, setCompletion } = useLessonCompletion();

  async function handleFinish() {
    const result = completed ? "saved" : await setCompletion(true);
    // A new certificate opens its own dialog, which links back to the course.
    if (result === "saved") router.push(`/dashboard/courses/${courseSlug}`);
  }

  return (
    <Button size="lg" onClick={handleFinish} disabled={isPending}>
      {isPending ? (
        <Loader2Icon className="size-4 animate-spin" />
      ) : (
        <AwardIcon className="size-4" />
      )}
      Finish course
    </Button>
  );
}
