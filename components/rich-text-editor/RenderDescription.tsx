import TextAlign from "@tiptap/extension-text-align";
import { generateHTML } from "@tiptap/html";
import type { JSONContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import parse from "html-react-parser";

interface RenderDescriptionProps {
  json: JSONContent;
}

/** A server component, so readers don't download the editor's code. */
export function RenderDescription({ json }: RenderDescriptionProps) {
  const html = generateHTML(json, [
    StarterKit,
    TextAlign.configure({ types: ["heading", "paragraph"] }),
  ]);

  return (
    <div className="prose dark:prose-invert prose-li:marker:text-primary max-w-none">
      {parse(html)}
    </div>
  );
}
