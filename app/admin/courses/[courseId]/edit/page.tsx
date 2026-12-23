import { adminGetCourse } from "@/app/data/admin/admin-get-course";
import { adminGetCategoryOptions } from "@/app/data/admin/admin-get-category-options";
import Link from "next/link";
import { EyeIcon } from "lucide-react";

import { CourseStatusBadge } from "@/components/general/CourseStatusBadge";
import { buttonVariants } from "@/components/ui/button";
import { readParam, type SearchParams } from "@/lib/list-params";
import { PageHeader } from "@/components/layout/PageHeader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EditCourseForm } from "./_components/EditCourseForm";
import { EditCourseStructureForm } from "./_components/EditCourseStructureForm";
import { PublishChecklist } from "./_components/PublishChecklist";
import NewChapterModal from "./_components/NewChapterModal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Params = Promise<{ courseId: string }>;

export const metadata = { title: "Edit course | KnowSphere Admin" };

export default async function EditCoursePage({
  params,
  searchParams,
}: {
  params: Params;
  searchParams: Promise<SearchParams>;
}) {
  const { courseId } = await params;
  const tab = readParam(await searchParams, "tab");
  const [course, categoryOptions] = await Promise.all([
    adminGetCourse(courseId),
    adminGetCategoryOptions(),
  ]);

  return (
    <div>
      <PageHeader
        parents={[{ label: "Courses", href: "/admin/courses" }]}
        current={course.title}
        title={
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            {course.title}
            <CourseStatusBadge status={course.status} />
          </span>
        }
        actions={
          <Link
            href={`/dashboard/courses/${course.slug}`}
            className={buttonVariants({ variant: "outline" })}
          >
            <EyeIcon />
            View as learner
          </Link>
        }
      />

      <PublishChecklist course={course} />

      <Tabs
        defaultValue={tab === "structure" ? "course-structure" : "basic-info"}
        className="w-full"
      >
        <TabsList className="w-full grid grid-cols-2">
          <TabsTrigger value="basic-info">Basic Info</TabsTrigger>
          <TabsTrigger value="course-structure">Course Structure</TabsTrigger>
        </TabsList>

        {/* Stays mounted, so switching tabs keeps unsaved edits. */}
        <TabsContent value="basic-info" keepMounted>
          <EditCourseForm
            // Start fresh from the saved course after each save.
            key={course.updatedAt.toISOString()}
            courseId={courseId}
            course={course}
            categoryOptions={categoryOptions}
          />
        </TabsContent>

        <TabsContent value="course-structure">
          <Card>
            <CardHeader className="flex items-center justify-between">
              <CardTitle>Course Structure</CardTitle>
              <NewChapterModal courseId={course.id} />
            </CardHeader>
            <CardContent>
              <EditCourseStructureForm course={course} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
