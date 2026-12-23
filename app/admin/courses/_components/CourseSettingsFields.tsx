import { Controller } from "react-hook-form";

import type { tCategoryOption } from "@/app/data/admin/admin-get-category-options";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatEnumLabel } from "@/lib/format/enum-label";
import { ECourseLevel, ECourseStatus } from "@/lib/zod-schemas";

import { CategoryMultiSelect } from "./CategoryMultiSelect";
import type { CourseFormInstance } from "./course-form-types";

interface CourseSettingsFieldsProps {
  form: CourseFormInstance;
  categoryOptions: tCategoryOption[];
}

/** Categories, level, duration, price and publication status. */
export function CourseSettingsFields({
  form,
  categoryOptions,
}: CourseSettingsFieldsProps) {
  return (
    <>
      {/* Category + Level */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Controller
          name="categories"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="categories">Categories</FieldLabel>
              <CategoryMultiSelect
                value={field.value ?? []}
                onChange={field.onChange}
                options={categoryOptions}
              />
              <FieldDescription>
                Pick existing categories or type to create a new one (up to
                10 per course)
              </FieldDescription>
              {fieldState.invalid && (
                <FieldError errors={[fieldState.error]} />
              )}
            </Field>
          )}
        />

        <Controller
          name="level"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="level">Level</FieldLabel>
              <Select
                name={field.name}
                value={field.value}
                onValueChange={field.onChange}
              >
                <SelectTrigger
                  id="level"
                  aria-invalid={fieldState.invalid}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(ECourseLevel).map((level) => (
                    <SelectItem key={level} value={level}>
                      {formatEnumLabel(level)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldDescription>
                Choose the difficulty level
              </FieldDescription>
              {fieldState.invalid && (
                <FieldError errors={[fieldState.error]} />
              )}
            </Field>
          )}
        />
      </div>

      {/* Duration + Price */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Controller
          name="duration"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="duration">
                Duration (minutes)
              </FieldLabel>
              <Input
                {...field}
                id="duration"
                type="number"
                min="1"
                placeholder="60"
                aria-invalid={fieldState.invalid}
                value={String(field.value ?? "")}
                onChange={(e) => field.onChange(e.target.valueAsNumber)}
              />
              <FieldDescription>
                Total course duration in minutes
              </FieldDescription>
              {fieldState.invalid && (
                <FieldError errors={[fieldState.error]} />
              )}
            </Field>
          )}
        />

        <Controller
          name="priceCents"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="price">Price</FieldLabel>
              <Input
                {...field}
                id="price"
                type="number"
                min="0"
                step="0.01"
                placeholder="0.00"
                aria-invalid={fieldState.invalid}
                value={
                  field.value ? String(Number(field.value) / 100) : ""
                }
                onChange={(e) => {
                  const dollars = e.target.valueAsNumber;
                  field.onChange(
                    Number.isNaN(dollars) ? 0 : Math.round(dollars * 100),
                  );
                }}
              />
              <FieldDescription>
                Course price in dollars (minimum 0)
              </FieldDescription>
              {fieldState.invalid && (
                <FieldError errors={[fieldState.error]} />
              )}
            </Field>
          )}
        />
      </div>

      {/* Status */}
      <Controller
        name="status"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="status">Status</FieldLabel>
            <Select
              name={field.name}
              value={field.value}
              onValueChange={field.onChange}
            >
              <SelectTrigger
                id="status"
                aria-invalid={fieldState.invalid}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.values(ECourseStatus).map((status) => (
                  <SelectItem key={status} value={status}>
                    {formatEnumLabel(status)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldDescription>
              Set the course publication status
            </FieldDescription>
            {fieldState.invalid && (
              <FieldError errors={[fieldState.error]} />
            )}
          </Field>
        )}
      />
    </>
  );
}
