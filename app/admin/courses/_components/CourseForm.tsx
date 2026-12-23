"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldGroup } from "@/components/ui/field";
import {
  courseSchema,
  CourseSchemaType,
  ECourseLevel,
  ECourseStatus,
} from "@/lib/zod-schemas";
import { useTransition } from "react";
import { tryCatch } from "@/lib/try-catch";
import { useConfetti } from "@/hooks/use-confetti";
import { useUnsavedWarning } from "@/hooks/use-unsaved-warning";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { tApiResponse } from "@/types/api";
import type { tCategoryOption } from "@/app/data/admin/admin-get-category-options";

import { CourseContentFields } from "./CourseContentFields";
import { CourseSettingsFields } from "./CourseSettingsFields";

export type CourseFormProps = {
  initialValues?: Partial<CourseSchemaType>;
  submitAction: (
    data: CourseSchemaType,
  ) => Promise<
    | tApiResponse<unknown>
    | { status: "success" | "error"; message: string; data: unknown }
  >;
  categoryOptions: tCategoryOption[];
  submitLabel?: string;
  pendingLabel?: string;
  successVerb?: string;
  successDescription?: string;
  /** Where to go after saving. Null stays on the page. */
  redirectTo?: string | null;
  onSubmitted?: () => void;
  formId?: string;
  showReset?: boolean;
  fireConfetti?: boolean;
  existingImageUrl?: string | null;
  existingImageKey?: string | null;
};

export function CourseForm({
  initialValues,
  submitAction,
  categoryOptions,
  submitLabel = "Create Course",
  pendingLabel = "Creating...",
  successVerb = "created",
  successDescription = "Your course has been created.",
  redirectTo = "/admin/courses",
  onSubmitted,
  formId = "course-form",
  showReset = true,
  fireConfetti = false,
  existingImageUrl = null,
  existingImageKey = null,
}: CourseFormProps) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const triggerConfetti = useConfetti();
  const form = useForm({
    resolver: zodResolver(courseSchema),
    defaultValues: {
      title: "",
      description: "",
      smallDesc: "",
      fileKey: "",
      priceCents: 0,
      duration: 1,
      level: ECourseLevel.BEGINNER,
      status: ECourseStatus.DRAFT,
      slug: "",
      categories: [],
      ...initialValues,
    },
  });

  const { isDirty } = form.formState;
  useUnsavedWarning(isDirty);

  const onSubmit = (data: CourseSchemaType) => {
    startTransition(async () => {
      const { data: result, error } = await tryCatch(submitAction(data));

      if (error) {
        toast.error("An unexpected error occurred. Please try again.");
        return;
      }

      if (result?.status === "success") {
        toast.success(`Course ${successVerb} successfully!`, {
          description: successDescription,
        });
        if (fireConfetti) {
          triggerConfetti();
        }
        // What was just saved is the new starting point.
        form.reset(data);
        onSubmitted?.();
        if (redirectTo) {
          router.push(redirectTo);
        } else {
          router.refresh();
        }
      } else if (result?.status === "error") {
        toast.error(result.message);
      }
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Basic Information</CardTitle>
        <CardDescription>
          Provide the basic details for the course.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form id={formId} onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup>
            <CourseContentFields
              form={form}
              existingImageUrl={existingImageUrl}
              existingImageKey={existingImageKey}
            />
            <CourseSettingsFields
              form={form}
              categoryOptions={categoryOptions}
            />
          </FieldGroup>
        </form>
      </CardContent>

      <CardFooter>
        <Field orientation="horizontal" className="justify-end">
          {showReset && (
            <Button
              type="button"
              variant="outline"
              onClick={() => form.reset()}
            >
              Reset
            </Button>
          )}
          {isDirty ? (
            <p className="text-sm text-muted-foreground">Unsaved changes</p>
          ) : null}
          <Button type="submit" form={formId} disabled={isPending}>
            {isPending ? pendingLabel : submitLabel}
          </Button>
        </Field>
      </CardFooter>
    </Card>
  );
}
