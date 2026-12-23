import { RenderDescription } from "@/components/rich-text-editor/RenderDescription";
import { parseRichText } from "@/components/rich-text-editor/parse-rich-text";

export function LessonOverview({ description }: { description: string | null }) {
  const parsed = parseRichText(description);

  if (!parsed) {
    return (
      <p className="text-sm text-muted-foreground">
        No description provided for this lesson.
      </p>
    );
  }

  return <RenderDescription json={parsed} />;
}
