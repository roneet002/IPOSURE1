import sanitizeHtml from "sanitize-html";

/**
 * The admin rich text editor stores HTML, so HTML is also the one place in this app where
 * markup reaches a page unescaped. Everything that protects a visitor lives in this file:
 *
 *  - only the tags the toolbar can produce survive the save,
 *  - `style` is read property by property, so a pasted `background-image:url(javascript:…)`
 *    or a colour/position hack cannot get through,
 *  - a link to **another** site always opens with `rel="noopener noreferrer nofollow"`, and only
 *    over http/https, while a link to **our own** page keeps its link equity and stays in the
 *    same tab (see `linkAttributes`),
 *  - an image is kept only when it was uploaded through /api/upload, so a pasted third-party
 *    picture — the usual source of a copyright claim — never reaches a reader.
 *
 * Sanitising happens on save (server side) and again on render, so a row written before this
 * existed, or edited straight in the database, still cannot inject a script.
 */

const ALLOWED_TAGS = [
  "p",
  "br",
  "hr",
  "h2",
  "h3",
  "h4",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "mark",
  "sub",
  "sup",
  "code",
  "pre",
  "ul",
  "ol",
  "li",
  "blockquote",
  "a",
  "span",
  "img",
  // The table the toolbar inserts. `colgroup`/`col` are deliberately left out: they only carry
  // the pixel widths of a resizable table, and `.prose-market table` already sizes the table.
  "table",
  "thead",
  "tbody",
  "tr",
  "th",
  "td",
];

const INLINE_ALLOWED_TAGS = ["br", "strong", "b", "em", "i", "u", "s", "mark", "sub", "sup", "code", "a", "span"];

/** Font size and text alignment are the two visual controls the editor offers. */
const ALLOWED_STYLES = {
  "*": {
    "font-size": [/^\d+(\.\d+)?(px|rem|em|%)$/],
    "text-align": [/^(left|right|center|justify)$/],
  },
  // Tiptap's Highlight control stores its colour on <mark>. Keep that formatting without
  // opening style attributes to arbitrary properties or values.
  mark: {
    "background-color": [/^#[0-9a-f]{3,8}$/i],
  },
};

/**
 * Where an uploaded picture lives: `/uploads/…` while `npm run dev` writes into `public/`, and
 * the project's own Vercel Blob host in production (`https://<store>.public.blob.vercel-storage.com/…`).
 */
const OWN_IMAGE_SRC = /^(\/uploads\/|https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\/)/i;

/** 200 kB is far beyond any real article and keeps a stray paste from bloating a document. */
export const RICH_TEXT_MAX_CHARS = 200_000;

/**
 * Hosts that count as this site, derived from NEXT_PUBLIC_SITE_URL so an internal link stays
 * internal on whatever domain the project is deployed to. The laptop ports are included so a link
 * typed while editing locally is still recognised as internal after deployment.
 */
const OWN_HOSTS = (() => {
  const hosts = new Set(["localhost:3001", "localhost:3000", "127.0.0.1:3001"]);
  const base = process.env.NEXT_PUBLIC_SITE_URL;
  if (base) {
    try {
      hosts.add(new URL(base).host.toLowerCase());
    } catch {
      /* an unusable site URL just leaves the localhost defaults */
    }
  }
  return hosts;
})();

/** A root-relative path, a fragment, or an absolute URL that lands on our own domain. */
function isOwnLinkHref(href: string): boolean {
  const raw = href.trim();
  if (raw.startsWith("#")) return true;
  // `/about` is internal, `//evil.example` is not.
  if (raw.startsWith("/")) return !raw.startsWith("//") && !raw.startsWith("/\\");
  try {
    const url = new URL(raw);
    if (url.protocol !== "http:" && url.protocol !== "https:") return false;
    return OWN_HOSTS.has(url.host.toLowerCase());
  } catch {
    return false;
  }
}

/**
 * Attributes for a link inside a stored body.
 *
 * Off-site links keep the hardening the file was written for: new tab, `nofollow`, `noreferrer`.
 * A link to one of our own pages is the opposite case — `nofollow` there tells Google not to pass
 * weight along our own internal linking, and `target="_blank"` makes a reader leave the page they
 * were reading. So an internal href is kept in-tab with any stale `nofollow`/`target` removed
 * (rows were sanitised under the old rule, and the editor can set `rel` itself).
 */
function linkAttributes(attribs: Record<string, string>): { tagName: string; attribs: Record<string, string> } {
  const href = String(attribs.href ?? "");
  const scheme = href.trim().toLowerCase().split(/[/?#]/)[0];
  const isMail = scheme.startsWith("mailto:") || scheme.startsWith("tel:");
  if (!isOwnLinkHref(href) && !isMail)
    return { tagName: "a", attribs: { ...attribs, target: "_blank", rel: "noopener noreferrer nofollow" } };

  const kept: Record<string, string> = { ...attribs };
  delete kept.target;
  const rel = String(attribs.rel ?? "")
    .split(/\s+/)
    .filter((token) => token && token !== "nofollow" && token !== "noopener" && token !== "noreferrer");
  if (rel.length) kept.rel = rel.join(" ");
  else delete kept.rel;
  return { tagName: "a", attribs: kept };
}

export function sanitizeRichText(input: string): string {
  if (!input) return "";
  const clean = sanitizeHtml(input.slice(0, RICH_TEXT_MAX_CHARS), {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: {
      a: ["href", "title", "target", "rel"],
      span: ["style"],
      mark: ["style"],
      p: ["style"],
      h2: ["style"],
      h3: ["style"],
      h4: ["style"],
      blockquote: ["style"],
      li: ["style"],
      td: ["style", "colspan", "rowspan"],
      th: ["style", "colspan", "rowspan"],
      img: ["src", "alt", "title"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    parseStyleAttributes: true,
    allowedStyles: ALLOWED_STYLES,
    transformTags: {
      a: (_tag, attribs) => linkAttributes(attribs as Record<string, string>),
      // Returning an empty tag name drops the element itself, not just the `src`, so a hotlinked
      // image leaves no broken box behind and no third-party file is ever requested.
      img: (_tag, attribs) =>
        OWN_IMAGE_SRC.test(String(attribs.src ?? "")) ? { tagName: "img", attribs } : { tagName: "", attribs: {} },
    },
  });
  // An empty editor leaves <p></p> behind; store nothing instead so the UI can fall back.
  return clean.replace(/^(<(p|h[2-4]|div|blockquote)>(&nbsp;|<br\s*\/?>|\s|<\/[a-z0-9]+>)+)+$/i, "").trim();
}

/**
 * Headings, labels and card lines live inside an existing h1/h2/p/a. A full editor can still
 * produce a paragraph there, which would be invalid HTML, so inline fields are sanitised with only
 * phrasing tags. Block tags are discarded while their text is kept; closing blocks become a space
 * so two accidentally joined paragraphs do not run together.
 */
export function sanitizeInlineRichText(input: string, options: { allowLinks?: boolean } = {}): string {
  if (!input) return "";
  const allowLinks = options.allowLinks !== false;
  const spaced = String(input).replace(
    /<\/(p|h[1-6]|ul|ol|li|blockquote|div|table|thead|tbody|tr|th|td|pre|figure)>/gi,
    " "
  );
  return sanitizeHtml(spaced.slice(0, RICH_TEXT_MAX_CHARS), {
    allowedTags: allowLinks ? INLINE_ALLOWED_TAGS : INLINE_ALLOWED_TAGS.filter((tag) => tag !== "a"),
    allowedAttributes: {
      a: ["href", "title", "target", "rel"],
      span: ["style"],
      mark: ["style"],
    },
    allowedSchemes: ["http", "https", "mailto"],
    parseStyleAttributes: true,
    allowedStyles: ALLOWED_STYLES,
    transformTags: allowLinks
      ? { a: (_tag, attribs) => linkAttributes(attribs as Record<string, string>) }
      : undefined,
  }).trim();
}

/**
 * Rich text rows usually start with a block tag, but older editor rows can begin with plain
 * words before their first HTML tag. Detect any supported tag so mixed rows still render safely.
 */
export function isRichTextHtml(text: string | null | undefined): boolean {
  return /<\/?(p|h[1-6]|ul|ol|li|blockquote|div|table|figure|img|hr|pre|strong|em|b|i|u|s|mark|sub|sup|span|a|code)\b|<br\s*\/?>/i.test(
    String(text ?? "")
  );
}

/**
 * Escape a plain database value before inserting it into an admin-authored rich-text template.
 * RichText intentionally recognises HTML in its input for backward compatibility, so a fund name,
 * broker name or search query must never be interpolated into that HTML without this step.
 */
export function escapeRichTextValue(value: string): string {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Plain text version for meta descriptions and search snippets. */
export function richTextToText(text: string | null | undefined, max = 300): string {
  if (!text) return "";
  const flat = String(text)
    .replace(/<\/(p|h[1-6]|li|blockquote)>/gi, " ")
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
  return flat.length > max ? `${flat.slice(0, max - 1).trimEnd()}…` : flat;
}
