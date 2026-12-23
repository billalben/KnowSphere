import { VideoIcon } from "lucide-react";
import type { Metadata } from "next";

import { EmptyState } from "@/components/general/EmptyState";
import { getCourseForLearning } from "@/app/data/user/get-course-for-learning";
import { getLearningTitle } from "@/app/data/user/get-learning-title";
import { getMyCertificateForCourse } from "@/app/data/user/get-my-certificate-for-course";

import { CourseCompletionBanner } from "./_components/CourseCompletionBanner";
import { CourseOverviewHeader } from "./_components/CourseOverviewHeader";
import { DashboardCourseChapters } from "./_components/DashboardCourseChapters";

interface PageParams {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: PageParams): Promise<Metadata> {
  const { slug } = await params;
  return { title: (await getLearningTitle(slug)) ?? "Course" };
}

export default async function CourseLearnOverviewPage({ params }: PageParams) {
  const { slug } = await params;
  const course = await getCourseForLearning({ slug });

  const lessons = course.courseChapters.flatMap((chapter) => chapter.lessons);
  const totalLessons = lessons.length;
  const completedCount = lessons.filter((lesson) => lesson.completed).length;

  const certificate = await getMyCertificateForCourse({
    courseId: course.id,
  });

  return (
    <div className="flex flex-1 flex-col space-y-6">
      <CourseOverviewHeader
        slug={course.slug}
        title={course.title}
        smallDesc={course.smallDesc}
        imageUrl={course.imageUrl}
        resumeLessonId={course.resumeLessonId}
        completedCount={completedCount}
        totalLessons={totalLessons}
      />

      {totalLessons > 0 ? (
        <CourseCompletionBanner
          courseId={course.id}
          courseSlug={course.slug}
          totalLessons={totalLessons}
          completedLessons={completedCount}
          certificate={certificate}
        />
      ) : null}

      {totalLessons === 0 ? (
        <EmptyState
          fill
          icon={VideoIcon}
          title="Course content coming soon"
          description="The instructor is still building this course. Check back later."
        />
      ) : (
        <DashboardCourseChapters
          chapters={course.courseChapters}
          courseSlug={course.slug}
        />
      )}
    </div>
  );
}
