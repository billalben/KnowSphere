import { adminGetLesson } from "@/app/data/admin/admin-get-lesson";
import { adminGetLessonQuiz } from "@/app/data/admin/admin-get-lesson-quiz";
import { PageHeader } from "@/components/layout/PageHeader";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { LessonForm } from "./_components/LessonForm";
import { QuizEditor } from "./_components/QuizEditor";

export const metadata = { title: "Edit lesson" };

type TPrarams = Promise<{
  courseId: string;
  chapterId: string;
  lessonId: string;
}>;

export default async function LessonPage({ params }: { params: TPrarams }) {
  const { courseId, chapterId, lessonId } = await params;
  const [lesson, quiz] = await Promise.all([
    adminGetLesson({ id: lessonId }),
    adminGetLessonQuiz({ lessonId }),
  ]);

  return (
    <div>
      <PageHeader
        parents={[
          { label: "Courses", href: "/admin/courses" },
          {
            label: lesson.chapter.course.title,
            href: `/admin/courses/${courseId}/edit?tab=structure`,
          },
        ]}
        title={lesson.title}
      />

      <Tabs defaultValue="lesson-details" className="w-full">
        <TabsList className="w-full grid grid-cols-2">
          <TabsTrigger value="lesson-details">Lesson Details</TabsTrigger>
          <TabsTrigger value="quiz">Quiz</TabsTrigger>
        </TabsList>

        {/* Both stay mounted, so switching tabs keeps unsaved edits. */}
        <TabsContent value="lesson-details" keepMounted>
          <LessonForm courseId={courseId} chapterId={chapterId} data={lesson} />
        </TabsContent>

        <TabsContent value="quiz" keepMounted>
          <QuizEditor lessonId={lessonId} initialQuiz={quiz} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
