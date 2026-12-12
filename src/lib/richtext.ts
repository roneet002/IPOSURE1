/**
 * Utilities for content that may be stored as HTML (from the admin rich text
 * editor) or as legacy plain text.
 */

/** Strip HTML tags/entities and collapse whitespace — for teasers, meta
 *  descriptions and JSON-LD where raw markup must never leak. */
export function stripHtml(s?: string | null): string {
  if (!s) return "";
  return s
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}
