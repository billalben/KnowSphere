import { getCourseBySlug } from "@/app/data/course/get-course-by-slug";
import { formatDuration } from "@/lib/format/duration";
import { formatEnumLabel } from "@/lib/format/enum-label";
import { formatPrice } from "@/lib/format/price";
import { renderShareImage, SHARE_IMAGE_SIZE } from "@/lib/share-image";

export const alt = "Course on KnowSphere";
export const size = SHARE_IMAGE_SIZE;
export const contentType = "image/png";

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const course = await getCourseBySlug(slug);
  const lessons = course.courseChapters.flatMap((c) => c.lessons).length;

  return renderShareImage({
    label: course.categories[0]?.name ?? "Course",
    title: course.title,
    facts: [
      formatEnumLabel(course.level),
      lessons === 1 ? "1 lesson" : `${lessons} lessons`,
      formatDuration(course.duration),
      formatPrice(course.priceCents),
    ],
  });
}
