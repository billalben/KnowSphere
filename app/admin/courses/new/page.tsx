import { PageHeader } from "@/components/layout/PageHeader";
import { CourseForm } from "../_components/CourseForm";
import { adminGetCategoryOptions } from "@/app/data/admin/admin-get-category-options";
import { createCourse } from "../_actions/create-course";

export const metadata = { title: "New course" };

export default async function NewCoursePage() {
  const categoryOptions = await adminGetCategoryOptions();

  return (
    <>
      <PageHeader
        parents={[{ label: "Courses", href: "/admin/courses" }]}
        title="New course"
      />

      <CourseForm
        submitAction={createCourse}
        categoryOptions={categoryOptions}
        submitLabel="Create Course"
        pendingLabel="Creating..."
        successVerb="created"
        successDescription="Your course has been created."
        redirectTo="/admin/courses"
        fireConfetti
      />
    </>
  );
}
