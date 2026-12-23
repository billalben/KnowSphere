import type { JSONContent } from "@tiptap/react";

/** Reads stored TipTap JSON, or null when it is missing or not valid. */
export function parseRichText(value: string | null): JSONContent | null {
  if (!value) return null;
  try {
    const parsed = JSON.parse(value) as JSONContent;
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    return null;
  }
}
