import slugify from "slugify";
import { Controller } from "react-hook-form";

import { Uploader } from "@/components/file-uploader/Uploader";
import { RichTextEditor } from "@/components/rich-text-editor/Editor";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { formatSlug } from "@/lib/format/slug";

import type { CourseFormInstance } from "./course-form-types";

interface CourseContentFieldsProps {
  form: CourseFormInstance;
  existingImageUrl: string | null;
  existingImageKey: string | null;
}

/** What learners read and see: title, slug, descriptions and thumbnail. */
export function CourseContentFields({
  form,
  existingImageUrl,
  existingImageKey,
}: CourseContentFieldsProps) {
  return (
    <>
      {/* Title */}
      <Controller
        name="title"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="title">Title</FieldLabel>
            <Input
              {...field}
              id="title"
              placeholder="Course Title"
              aria-invalid={fieldState.invalid}
            />
            <FieldDescription>
              Enter a descriptive title for your course (5-32 characters)
            </FieldDescription>
            {fieldState.invalid && (
              <FieldError errors={[fieldState.error]} />
            )}
          </Field>
        )}
      />

      {/* Slug */}
      <Controller
        name="slug"
        control={form.control}
        render={({ field, fieldState }) => {
          const transformedSlug = field.value
            ? formatSlug(field.value)
            : "";

          const handleGenerateSlug = () => {
            const title = form.getValues("title");
            if (title) {
              form.setValue(
                "slug",
                slugify(title, { lower: true, strict: true }),
                { shouldValidate: true },
              );
            }
          };

          return (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="slug">Slug</FieldLabel>
              <div className="flex gap-2">
                <Input
                  {...field}
                  id="slug"
                  placeholder="course-slug"
                  aria-invalid={fieldState.invalid}
                  className="flex-1"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleGenerateSlug}
                >
                  Generate Slug
                </Button>
              </div>
              <FieldDescription>
                {transformedSlug && transformedSlug !== field.value && (
                  <>
                    suggested slug name:{" "}
                    <strong>{transformedSlug}</strong>
                  </>
                )}
              </FieldDescription>
              {fieldState.invalid && (
                <FieldError errors={[fieldState.error]} />
              )}
            </Field>
          );
        }}
      />

      {/* Small Description */}
      <Controller
        name="smallDesc"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="smallDesc">Short Description</FieldLabel>
            <Input
              {...field}
              id="smallDesc"
              placeholder="A brief description"
              aria-invalid={fieldState.invalid}
            />
            <FieldDescription>
              Brief summary of the course (max 100 characters)
            </FieldDescription>
            {fieldState.invalid && (
              <FieldError errors={[fieldState.error]} />
            )}
          </Field>
        )}
      />

      {/* Description */}
      <Controller
        name="description"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="description">Description</FieldLabel>
            <RichTextEditor field={field} />
            <FieldDescription>
              Detailed description of what students will learn (max 500
              characters)
            </FieldDescription>
            {fieldState.invalid && (
              <FieldError errors={[fieldState.error]} />
            )}
          </Field>
        )}
      />

      {/* Thumbnail */}
      <Controller
        name="fileKey"
        control={form.control}
        render={({ field }) => (
          <Field>
            <FieldLabel htmlFor="fileKey">
              Thumbnail{" "}
              <span className="text-muted-foreground font-normal">
                (Optional)
              </span>
            </FieldLabel>
            <Uploader
              initialPreviewUrl={existingImageUrl}
              initialKey={existingImageKey}
              onRemoveInitial={() => field.onChange("")}
              onUploadComplete={(key) => {
                field.onChange(key);
              }}
            />
            {field.value === "" && existingImageKey ? (
              <FieldDescription>
                Current thumbnail will be removed when you save. Drop a
                new file to replace it.
              </FieldDescription>
            ) : null}
          </Field>
        )}
      />
    </>
  );
}
