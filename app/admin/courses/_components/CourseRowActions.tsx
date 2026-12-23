import Link from "next/link";
import { EyeIcon, GlobeIcon, PencilIcon } from "lucide-react";

import { RowMenu } from "@/components/list/RowMenu";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";

import { deleteCourse } from "../_actions/delete-course";

interface CourseRowActionsProps {
  course: { id: string; slug: string; title: string; status: string };
}

export function CourseRowActions({ course }: CourseRowActionsProps) {
  return (
    <RowMenu
      itemName={course.title}
      deletion={{
        title: "Delete course?",
        description: (
          <>
            This permanently deletes <strong>{course.title}</strong>, including
            all chapters, lessons, enrollments and reviews.
          </>
        ),
        action: deleteCourse.bind(null, { courseId: course.id }),
      }}
    >
      <DropdownMenuItem
        render={<Link href={`/admin/courses/${course.id}/edit`} />}
      >
        <PencilIcon />
        Edit
      </DropdownMenuItem>
      <DropdownMenuItem
        render={<Link href={`/dashboard/courses/${course.slug}`} />}
      >
        <EyeIcon />
        View as learner
      </DropdownMenuItem>
      {course.status === "PUBLISHED" ? (
        <DropdownMenuItem render={<Link href={`/courses/${course.slug}`} />}>
          <GlobeIcon />
          Public page
        </DropdownMenuItem>
      ) : null}
    </RowMenu>
  );
}
