"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Dependency-free rich text editor (contentEditable + toolbar).
 * Emits an HTML string on change/blur so the value can be stored as-is and
 * rendered with dangerouslySetInnerHTML inside a `.prose` container.
 *
 * Toolbar mirrors the full AajKaMarket editor: bold/italic/underline/strike,
 * text colour + highlight, inline code, code block, alignment, font size,
 * headings, lists, quote, rule, link, table, image, undo/redo and an HTML
 * source view.
 */

type Props = {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minHeight?: number;
};

const FONT_SIZES: { label: string; cmd: string }[] = [
  { label: "Normal", cmd: "3" },
  { label: "Small", cmd: "2" },
  { label: "Large", cmd: "4" },
  { label: "X-Large", cmd: "5" },
  { label: "XX-Large", cmd: "6" },
];

const BTN =
  "min-w-8 h-8 px-1.5 rounded-md border border-line-dark bg-white text-[12px] font-bold text-ink transition hover:bg-brand hover:text-white cursor-pointer flex items-center justify-center";

export default function RichTextEditor({ value, onChange, placeholder, minHeight = 180 }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [source, setSource] = useState(false);
  const [sourceText, setSourceText] = useState("");

  // Keep the DOM in sync with `value` only when the editor is not focused, so
  // we never clobber the caret mid-typing.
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

  const exec = (command: string, arg?: string) => {
    const el = ref.current;
    if (!el) return;
    el.focus();
    document.execCommand(command, false, arg);
    emit();
  };

  // Wrap the current selection in an arbitrary tag (inline code).
  const wrapSelection = (tag: string) => {
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return;
    const text = sel.toString();
    document.execCommand("insertHTML", false, `<${tag}>${text}</${tag}>`);
    emit();
  };

  const insertLink = () => {
    const url = window.prompt("Link URL", "https://");
    if (url) exec("createLink", url);
  };

  const insertImage = () => {
    const url = window.prompt("Image URL", "https://");
    if (url) exec("insertImage", url);
  };

  const insertTable = () => {
    const cell = "padding:6px;border:1px solid #ccc";
    const html =
      `<table style="width:100%;border-collapse:collapse;margin:8px 0">` +
      `<tr><th style="${cell}">Header</th><th style="${cell}">Header</th><th style="${cell}">Header</th></tr>` +
      `<tr><td style="${cell}">&nbsp;</td><td style="${cell}">&nbsp;</td><td style="${cell}">&nbsp;</td></tr>` +
      `<tr><td style="${cell}">&nbsp;</td><td style="${cell}">&nbsp;</td><td style="${cell}">&nbsp;</td></tr>` +
      `</table><p><br/></p>`;
    exec("insertHTML", html);
  };

  const toggleSource = () => {
    const el = ref.current;
    if (!el) return;
    if (!source) {
      setSourceText(el.innerHTML);
      setSource(true);
    } else {
      el.innerHTML = sourceText;
      setSource(false);
      emit();
    }
  };

  return (
    <div className="w-full rounded-lg border border-line-dark bg-white overflow-hidden focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/15">
      {/* toolbar row 1 */}
      <div className="flex flex-wrap items-center gap-1 border-b border-line-dark bg-soft px-2 py-1.5">
        <button type="button" title="Bold" className={BTN} onMouseDown={(e) => e.preventDefault()} onClick={() => exec("bold")}><b>B</b></button>
        <button type="button" title="Italic" className={BTN} onMouseDown={(e) => e.preventDefault()} onClick={() => exec("italic")}><i>I</i></button>
        <button type="button" title="Underline" className={BTN} onMouseDown={(e) => e.preventDefault()} onClick={() => exec("underline")}><u>U</u></button>
        <button type="button" title="Strikethrough" className={BTN} onMouseDown={(e) => e.preventDefault()} onClick={() => exec("strikeThrough")}><s>S</s></button>

        <label title="Text colour" className="min-w-8 h-8 px-1 rounded-md border border-line-dark bg-white cursor-pointer flex items-center justify-center">
          <span className="text-[12px] font-bold" style={{ color: "#d97706" }}>A</span>
          <input type="color" className="sr-only" onChange={(e) => exec("foreColor", e.target.value)} />
        </label>
        <label title="Highlight" className="min-w-8 h-8 px-1 rounded-md border border-line-dark bg-white cursor-pointer flex items-center justify-center">
          <span className="text-[12px] font-bold bg-yellow-200 px-0.5">A</span>
          <input type="color" className="sr-only" onChange={(e) => exec("hiliteColor", e.target.value)} />
        </label>

        <button type="button" title="Inline code" className={BTN} onMouseDown={(e) => e.preventDefault()} onClick={() => wrapSelection("code")}>{"</>"}</button>
        <button type="button" title="Code block" className={BTN} onMouseDown={(e) => e.preventDefault()} onClick={() => exec("formatBlock", "PRE")}>{"{}"}</button>

        <button type="button" title="Align left" className={BTN} onMouseDown={(e) => e.preventDefault()} onClick={() => exec("justifyLeft")}>◀</button>
        <button type="button" title="Align center" className={BTN} onMouseDown={(e) => e.preventDefault()} onClick={() => exec("justifyCenter")}>≡</button>
        <button type="button" title="Align right" className={BTN} onMouseDown={(e) => e.preventDefault()} onClick={() => exec("justifyRight")}>▶</button>
        <button type="button" title="Justify" className={BTN} onMouseDown={(e) => e.preventDefault()} onClick={() => exec("justifyFull")}>↔</button>

        <select
          title="Font size"
          className="h-8 rounded-md border border-line-dark bg-white px-1 text-[12px] font-bold text-ink cursor-pointer"
          defaultValue="3"
          onChange={(e) => exec("fontSize", e.target.value)}
        >
          {FONT_SIZES.map((s) => (
            <option key={s.cmd} value={s.cmd}>{s.label}</option>
          ))}
        </select>

        <button type="button" title="Heading 2" className={BTN} onMouseDown={(e) => e.preventDefault()} onClick={() => exec("formatBlock", "H2")}>H2</button>
        <button type="button" title="Heading 3" className={BTN} onMouseDown={(e) => e.preventDefault()} onClick={() => exec("formatBlock", "H3")}>H3</button>
        <button type="button" title="Paragraph" className={BTN} onMouseDown={(e) => e.preventDefault()} onClick={() => exec("formatBlock", "P")}>P</button>

        <button type="button" title="Bulleted list" className={BTN} onMouseDown={(e) => e.preventDefault()} onClick={() => exec("insertUnorderedList")}>• List</button>
        <button type="button" title="Numbered list" className={BTN} onMouseDown={(e) => e.preventDefault()} onClick={() => exec("insertOrderedList")}>1. List</button>
        <button type="button" title="Quote" className={BTN} onMouseDown={(e) => e.preventDefault()} onClick={() => exec("formatBlock", "BLOCKQUOTE")}>“</button>
        <button type="button" title="Horizontal rule" className={BTN} onMouseDown={(e) => e.preventDefault()} onClick={() => exec("insertHorizontalRule")}>—</button>

        <button type="button" title="Insert link" className={BTN} onMouseDown={(e) => e.preventDefault()} onClick={insertLink}>🔗</button>
        <button type="button" title="Remove link" className={BTN} onMouseDown={(e) => e.preventDefault()} onClick={() => exec("unlink")}>⛓✕</button>
        <button type="button" title="Insert table" className={BTN} onMouseDown={(e) => e.preventDefault()} onClick={insertTable}>▦ Table</button>
      </div>

      {/* toolbar row 2 */}
      <div className="flex flex-wrap items-center gap-1 border-b border-line-dark bg-soft px-2 py-1.5">
        <button type="button" title="Insert image" className={BTN} onMouseDown={(e) => e.preventDefault()} onClick={insertImage}>🖼 Image</button>
        <button type="button" title="Undo" className={BTN} onMouseDown={(e) => e.preventDefault()} onClick={() => exec("undo")}>↶</button>
        <button type="button" title="Redo" className={BTN} onMouseDown={(e) => e.preventDefault()} onClick={() => exec("redo")}>↷</button>
        <button type="button" title="Clear formatting" className={BTN} onMouseDown={(e) => e.preventDefault()} onClick={() => exec("removeFormat")}>✕</button>
        <button
          type="button"
          title="HTML source"
          className={`${BTN} ${source ? "!bg-brand !text-white" : ""}`}
          onMouseDown={(e) => e.preventDefault()}
          onClick={toggleSource}
        >
          {"<html>"}
        </button>
      </div>

      {source ? (
        <textarea
          className="w-full font-mono text-xs text-ink outline-none px-3 py-2 bg-white"
          style={{ minHeight }}
          value={sourceText}
          onChange={(e) => setSourceText(e.target.value)}
        />
      ) : (
        <div
          ref={ref}
          contentEditable
          suppressContentEditableWarning
          role="textbox"
          data-placeholder={placeholder}
          onInput={emit}
          onBlur={emit}
          className="admin-rich prose max-w-none px-3 py-2 text-sm text-ink outline-none"
          style={{ minHeight }}
        />
      )}
    </div>
  );
}
