import type { ReactNode } from "react";

/**
 * Renders stored body content that may be either:
 *  - HTML produced by the admin RichTextEditor, or
 *  - legacy plain text with blank-line-separated paragraphs.
 *
 * HTML is detected and injected inside a `.prose` container; plain text is
 * split on blank lines into paragraphs so old seed content keeps its shape.
 */

const HAS_TAG = /<[a-z][\s\S]*>/i;

type Props = {
  html?: string | null;
  className?: string;
  fallback?: ReactNode;
};

export default function RichContent({ html, className = "", fallback = "—" }: Props) {
  const v = (html ?? "").trim();
  if (!v) return <>{fallback}</>;

  if (HAS_TAG.test(v)) {
    return <div className={`prose max-w-none ${className}`.trim()} dangerouslySetInnerHTML={{ __html: v }} />;
  }

  const paragraphs = v
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className={`prose max-w-none ${className}`.trim()}>
      {paragraphs.map((p, i) => (
        <p key={i}>{p}</p>
      ))}
    </div>
  );
}
