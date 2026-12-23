import { levelStyles } from "@/components/general/LevelBadge";
import { Badge } from "@/components/ui/badge";
import { type tCourseDetail } from "@/app/data/course/get-course-by-slug";
import {
  BookOpenIcon,
  CalendarIcon,
  ClockIcon,
  GraduationCapIcon,
  PlayCircleIcon,
  TagIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

import { formatDate } from "@/lib/format/date";
import { formatEnumLabel } from "@/lib/format/enum-label";
import { formatDuration } from "@/lib/format/duration";

interface CourseInfoTagsProps {
  course: tCourseDetail;
  totalLessons: number;
  className?: string;
}

export function CourseInfoTags({
  course,
  totalLessons,
  className,
}: CourseInfoTagsProps) {
  const chaptersCount = course.courseChapters.length;

  const tags = [
    {
      key: "level",
      icon: GraduationCapIcon,
      label: formatEnumLabel(course.level),
      className: levelStyles[course.level],
    },
    {
      key: "duration",
      icon: ClockIcon,
      label: formatDuration(course.duration),
    },
    ...(course.categories.length > 0
      ? course.categories.map((c) => ({
          key: `category-${c.id}`,
          icon: TagIcon,
          label: c.name,
        }))
      : [
          {
            key: "category",
            icon: TagIcon,
            label: "Uncategorized",
          },
        ]),
    {
      key: "chapters",
      icon: BookOpenIcon,
      label: `${chaptersCount} ${chaptersCount === 1 ? "chapter" : "chapters"}`,
    },
    {
      key: "lessons",
      icon: PlayCircleIcon,
      label: `${totalLessons} ${totalLessons === 1 ? "lesson" : "lessons"}`,
    },
    {
      key: "updated",
      icon: CalendarIcon,
      label: `Updated ${formatDate(course.updatedAt)}`,
    },
  ];

  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {tags.map((tag) => (
        <Badge
          key={tag.key}
          variant="secondary"
          className={cn("gap-1.5", tag.className)}
        >
          <tag.icon className="size-3" />
          {tag.label}
        </Badge>
      ))}
    </div>
  );
}
