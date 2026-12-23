"use client";

import Link from "next/link";
import { useState } from "react";
import {
  EyeIcon,
  GlobeIcon,
  MoreHorizontalIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react";

import { ConfirmDeleteDialog } from "@/components/general/ConfirmDeleteDialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { deleteCourse } from "../_actions/delete-course";

interface CourseRowActionsProps {
  course: { id: string; slug: string; title: string; status: string };
}

export function CourseRowActions({ course }: CourseRowActionsProps) {
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          nativeButton
          render={
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Actions for ${course.title}`}
            />
          }
        >
          <MoreHorizontalIcon />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-44">
          <DropdownMenuItem
            render={<Link href={`/admin/courses/${course.id}/edit`} />}
          >
            <PencilIcon />
            Edit course
          </DropdownMenuItem>
          <DropdownMenuItem
            render={<Link href={`/dashboard/courses/${course.slug}`} />}
          >
            <EyeIcon />
            View as learner
          </DropdownMenuItem>
          {course.status === "PUBLISHED" ? (
            <DropdownMenuItem
              render={<Link href={`/courses/${course.slug}`} />}
            >
              <GlobeIcon />
              Public page
            </DropdownMenuItem>
          ) : null}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="destructive"
            onClick={() => setIsDeleteOpen(true)}
          >
            <Trash2Icon />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <ConfirmDeleteDialog
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        title="Delete course?"
        description={
          <>
            This permanently deletes <strong>{course.title}</strong>, including
            all chapters, lessons, enrollments and reviews.
          </>
        }
        action={deleteCourse.bind(null, { courseId: course.id })}
      />
    </>
  );
}
