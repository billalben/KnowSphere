import type { UseFormReturn } from "react-hook-form";
import type { z } from "zod";

import type { CourseSchemaType, courseSchema } from "@/lib/zod-schemas";

export type CourseFormInstance = UseFormReturn<
  z.input<typeof courseSchema>,
  unknown,
  CourseSchemaType
>;
