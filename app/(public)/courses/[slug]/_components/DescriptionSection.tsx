import { RenderDescription } from "@/components/rich-text-editor/RenderDescription";
import { ExpandableContent } from "@/components/ui/expandable-content";
import { parseRichText } from "@/components/rich-text-editor/parse-rich-text";

interface DescriptionSectionProps {
  description: string | null;
}

export function DescriptionSection({ description }: DescriptionSectionProps) {
  const parsed = parseRichText(description);
  if (!parsed) return null;

  return (
    <section className="space-y-4">
      <h2 className="text-xl md:text-2xl font-semibold tracking-tight">
        About this course
      </h2>
      <ExpandableContent>
        <RenderDescription json={parsed} />
      </ExpandableContent>
    </section>
  );
}
