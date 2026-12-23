"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { useTransition } from "react";
import { toast } from "sonner";
import { Loader2Icon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { tryCatch } from "@/lib/try-catch";
import { categorySchema, type CategorySchemaType } from "@/lib/zod-schemas";

import { createCategoryAction, updateCategoryAction } from "../actions";

interface CategoryFormProps {
  /** The category to edit. Leave out to create one. */
  category?: { id: string; name: string };
  /** Called after saving, and on cancel. */
  onDone: () => void;
}

export function CategoryForm({ category, onDone }: CategoryFormProps) {
  const [isPending, startTransition] = useTransition();

  const form = useForm<CategorySchemaType>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: category?.name ?? "" },
  });

  const onSubmit = (values: CategorySchemaType) => {
    startTransition(async () => {
      const action = category
        ? updateCategoryAction({ id: category.id, name: values.name })
        : createCategoryAction({ name: values.name });

      const { data: result, error } = await tryCatch(action);

      if (error) {
        toast.error("An unexpected error occurred. Please try again.");
        return;
      }

      if (result?.status === "success") {
        toast.success(result.message);
        onDone();
      } else if (result?.status === "error") {
        toast.error(result.message);
      }
    });
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
      <FieldGroup>
        <Controller
          name="name"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="category-name">Name</FieldLabel>
              <Input
                {...field}
                id="category-name"
                placeholder="e.g. Web Development"
                aria-invalid={fieldState.invalid}
                disabled={isPending}
                autoComplete="off"
              />
              <FieldDescription>
                2–50 characters. Letters, numbers, spaces and &+- are allowed.
              </FieldDescription>
              {fieldState.invalid && (
                <FieldError errors={[fieldState.error]} />
              )}
            </Field>
          )}
        />

        <Field orientation="horizontal" className="justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={onDone}
            disabled={isPending}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={isPending}>
            {isPending ? (
              <>
                <Loader2Icon className="size-4 animate-spin" />
                Saving...
              </>
            ) : category ? (
              "Save changes"
            ) : (
              "Create category"
            )}
          </Button>
        </Field>
      </FieldGroup>
    </form>
  );
}
