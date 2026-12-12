"use client";

import { useEffect, useRef } from "react";

/**
 * Dependency-free rich text editor (contentEditable + toolbar).
 * Emits an HTML string on change/blur so the value can be stored as-is
 * and rendered with dangerouslySetInnerHTML inside a .prose container.
 */

type Props = {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minHeight?: number;
};

type Cmd =
  | { kind: "exec"; command: string; arg?: string; label: string; title: string }
  | { kind: "link"; label: string; title: string };

const COMMANDS: Cmd[] = [
  { kind: "exec", command: "bold", label: "B", title: "Bold" },
  { kind: "exec", command: "italic", label: "I", title: "Italic" },
  { kind: "exec", command: "underline", label: "U", title: "Underline" },
  { kind: "exec", command: "formatBlock", arg: "H2", label: "H2", title: "Heading 2" },
  { kind: "exec", command: "formatBlock", arg: "H3", label: "H3", title: "Heading 3" },
  { kind: "exec", command: "formatBlock", arg: "P", label: "¶", title: "Paragraph" },
  { kind: "exec", command: "insertUnorderedList", label: "• List", title: "Bulleted list" },
  { kind: "exec", command: "insertOrderedList", label: "1. List", title: "Numbered list" },
  { kind: "exec", command: "removeFormat", label: "✕ Format", title: "Clear formatting" },
  { kind: "link", label: "🔗 Link", title: "Insert link" },
];

export default function RichTextEditor({ value, onChange, placeholder, minHeight = 160 }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  // Keep the DOM in sync with `value` only when the editor is not focused,
  // so we never clobber the caret mid-typing.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (document.activeElement !== el && el.innerHTML !== (value || "")) {
      el.innerHTML = value || "";
    }
  }, [value]);

  const emit = () => {
    const el = ref.current;
    if (el) onChange(el.innerHTML);
  };

  const run = (cmd: Cmd) => {
    const el = ref.current;
    if (!el) return;
    el.focus();
    if (cmd.kind === "link") {
      const url = window.prompt("Link URL", "https://");
      if (url) document.execCommand("createLink", false, url);
    } else {
      document.execCommand(cmd.command, false, cmd.arg);
    }
    emit();
  };

  return (
    <div className="w-full rounded-lg border border-line-dark bg-white overflow-hidden focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/15">
      <div className="flex flex-wrap gap-1 border-b border-line-dark bg-soft px-2 py-1.5">
        {COMMANDS.map((c, i) => (
          <button
            key={i}
            type="button"
            title={c.title}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => run(c)}
            className="min-w-7 rounded-md border border-line-dark bg-white px-2 py-1 text-xs font-bold text-ink transition hover:bg-brand hover:text-white cursor-pointer"
          >
            {c.label}
          </button>
        ))}
      </div>
      <div
        ref={ref}
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        data-placeholder={placeholder}
        onInput={emit}
        onBlur={emit}
        className="admin-rich prose max-w-none px-3 py-2 text-sm text-ink outline-none empty:before:text-muted"
        style={{ minHeight }}
      />
    </div>
  );
}
