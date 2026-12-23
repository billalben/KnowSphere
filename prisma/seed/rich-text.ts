type Mark = { type: "bold" | "code" };
type Node = {
  type: string;
  attrs?: Record<string, unknown>;
  content?: Node[];
  marks?: Mark[];
  text?: string;
};

function inline(text: string): Node[] {
  return text
    .split(/(`[^`]+`|\*\*[^*]+\*\*)/)
    .filter(Boolean)
    .map((part) => {
      if (part.startsWith("`")) {
        return { type: "text", text: part.slice(1, -1), marks: [{ type: "code" }] };
      }
      if (part.startsWith("**")) {
        return { type: "text", text: part.slice(2, -2), marks: [{ type: "bold" }] };
      }
      return { type: "text", text: part };
    });
}

/**
 * Turns light markup into the TipTap JSON the app stores:
 * "## " heading, "- " bullet, "$ " code line (consecutive lines are grouped),
 * anything else is a paragraph.
 */
export function toDocument(lines: string[]): string {
  const content: Node[] = [];

  for (const line of lines) {
    const last = content.at(-1);

    if (line.startsWith("## ")) {
      content.push({
        type: "heading",
        attrs: { level: 3 },
        content: inline(line.slice(3)),
      });
    } else if (line.startsWith("- ")) {
      const item: Node = {
        type: "listItem",
        content: [{ type: "paragraph", content: inline(line.slice(2)) }],
      };
      if (last?.type === "bulletList") last.content?.push(item);
      else content.push({ type: "bulletList", content: [item] });
    } else if (line.startsWith("$ ")) {
      const code = line.slice(2);
      const existing = last?.type === "codeBlock" ? last.content?.[0] : null;
      if (existing) existing.text += `\n${code}`;
      else {
        content.push({
          type: "codeBlock",
          content: [{ type: "text", text: code }],
        });
      }
    } else {
      content.push({ type: "paragraph", content: inline(line) });
    }
  }

  return JSON.stringify({ type: "doc", content });
}
