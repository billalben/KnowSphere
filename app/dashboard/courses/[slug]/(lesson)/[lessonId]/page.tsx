import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { getCourseForLearning } from "@/app/data/user/get-course-for-learning";
import { getLearningTitle } from "@/app/data/user/get-learning-title";
import { getLessonComments } from "@/app/data/user/get-lesson-comments";
import { getLessonQuizForUser } from "@/app/data/user/get-lesson-quiz";
import { requireUser } from "@/app/data/user/require-user";
import { readListPreferences } from "@/lib/read-list-preferences";

import { LessonCompletionProvider } from "./_components/LessonCompletion";
import { LessonNav } from "./_components/LessonNav";
import { LessonOverview } from "./_components/LessonOverview";
import { LessonQuizSection } from "./_components/LessonQuizSection";
import { LessonTabs } from "./_components/LessonTabs";
import { LessonVideo } from "./_components/LessonVideo";
import { MarkCompleteButton } from "./_components/MarkCompleteButton";
import { CommentsSection } from "./_components/comments/CommentsSection";

interface PageParams {
  params: Promise<{ slug: string; lessonId: string }>;
}

export async function generateMetadata({
  params,
}: PageParams): Promise<Metadata> {
  const { slug, lessonId } = await params;
  return { title: (await getLearningTitle(slug, lessonId)) ?? "Lesson" };
}

export default async function LessonPlayerPage({ params }: PageParams) {
  const { slug, lessonId } = await params;
  const course = await getCourseForLearning({ slug, currentLessonId: lessonId });

  const lessons = course.courseChapters.flatMap((chapter) => chapter.lessons);
  const currentIndex = lessons.findIndex((lesson) => lesson.id === lessonId);

  if (currentIndex === -1) {
    notFound();
  }

  const currentLesson = lessons[currentIndex];
  const prevLessonId = lessons[currentIndex - 1]?.id ?? null;
  const nextLesson = lessons[currentIndex + 1] ?? null;
  const unfinishedLessonId =
    lessons.find((lesson) => !lesson.completed && lesson.id !== lessonId)?.id ??
    null;

  const [session, { pageSize }] = await Promise.all([
    requireUser(),
    readListPreferences("learner"),
  ]);
  const [initialComments, quiz] = await Promise.all([
    getLessonComments({
      lessonId: currentLesson.id,
      viewerId: session.user.id,
      pageSize,
    }),
    getLessonQuizForUser({ lessonId: currentLesson.id }),
  ]);

  return (
    <LessonCompletionProvider
      key={currentLesson.id}
      lessonId={currentLesson.id}
      courseSlug={slug}
      completed={currentLesson.completed}
    >
      <div className="space-y-6">
        <LessonVideo
          lessonId={currentLesson.id}
          videoUrl={currentLesson.videoUrl}
          title={currentLesson.title}
          startAt={currentLesson.positionSeconds}
          trackProgress={course.isEnrolled}
          nextLesson={
            nextLesson
              ? {
                  href: `/dashboard/courses/${slug}/${nextLesson.id}`,
                  title: nextLesson.title,
                }
              : null
          }
        />

        <div className="space-y-4">
          <h1 className="text-2xl leading-tight font-bold tracking-tight text-balance md:text-3xl">
            {currentLesson.title}
          </h1>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <MarkCompleteButton />
            <LessonNav
              courseSlug={slug}
              prevLessonId={prevLessonId}
              nextLessonId={nextLesson?.id ?? null}
              unfinishedLessonId={unfinishedLessonId}
            />
          </div>
        </div>

        <LessonTabs
          tabs={[
            {
              value: "overview",
              label: "Overview",
              content: (
                <LessonOverview description={currentLesson.description} />
              ),
            },
            ...(quiz
              ? [
                  {
                    value: "quiz",
                    label: "Quiz",
                    count: quiz.questions.length,
                    content: <LessonQuizSection quiz={quiz} />,
                  },
                ]
              : []),
            {
              value: "discussion",
              label: "Discussion",
              count: initialComments.total,
              content: (
                <CommentsSection
                  lessonId={currentLesson.id}
                  initialPage={initialComments}
                  currentUserId={session.user.id}
                  currentUserRole={session.user.role ?? null}
                />
              ),
            },
          ]}
        />
      </div>
    </LessonCompletionProvider>
  );
}
