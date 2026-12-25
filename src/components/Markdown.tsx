import type { ElementType } from "react";
import { isRichTextHtml, sanitizeInlineRichText, sanitizeRichText } from "@/lib/rich-text";
import { renderMarkdown } from "@/lib/utils";

/**
 * Renders stored article copy. Two formats live in the database:
 *
 *  - markdown (everything written before the editor existed) — escaped first, so this is the
 *    only place HTML is injected and the renderer never passes markup through;
 *  - rich text HTML from the admin editor — sanitised again here, even though it was already
 *    sanitised on save, because a row can also be written straight into the database.
 *
 * `.prose-market` (globals.css) carries the typography for both, and is the same class the
 * editor uses, so the admin sees what the reader gets.
 */
export default function Markdown({ text, className = "" }: { text: string | null | undefined; className?: string }) {
  if (!text) return null;
  const html = isRichTextHtml(text) ? sanitizeRichText(text) : renderMarkdown(text);
  return (
    <div
      className={`prose-market text-[15px] text-gray-700 leading-relaxed ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

/**
 * Shared renderer for the shorter fields that now use the editor: H1/subheading, section titles,
 * notes and card copy. `inline` keeps the markup valid inside an existing heading/paragraph/link;
 * block fields use the same full allowlist as Markdown. Old markdown and plain strings still work.
 */
export function RichText({
  text,
  as: Tag = "span",
  className = "",
  inline = true,
  allowLinks = true,
}: {
  text: string | null | undefined;
  as?: ElementType;
  className?: string;
  inline?: boolean;
  allowLinks?: boolean;
}) {
  if (!text) return null;
  const source = isRichTextHtml(text) ? text : renderMarkdown(text);
  const html = inline ? sanitizeInlineRichText(source, { allowLinks }) : sanitizeRichText(source);
  return <Tag className={className || undefined} dangerouslySetInnerHTML={{ __html: html }} />;
}
