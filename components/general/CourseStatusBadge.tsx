import { Badge } from "@/components/ui/badge";
import { formatEnumLabel } from "@/lib/format/enum-label";
import type { CourseStatus } from "@/lib/generated/prisma/enums";

const styles: Record<CourseStatus, string> = {
  PUBLISHED: "bg-success/12 text-success",
  DRAFT: "bg-warning/12 text-warning",
  ARCHIVED: "bg-muted text-muted-foreground",
};

export function CourseStatusBadge({ status }: { status: CourseStatus }) {
  return <Badge className={styles[status]}>{formatEnumLabel(status)}</Badge>;
}
