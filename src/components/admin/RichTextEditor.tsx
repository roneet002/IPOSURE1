"use client";

import { useEffect, useRef, useState } from "react";
import { EditorContent, useEditor, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { FontSize, TextStyle } from "@tiptap/extension-text-style";
import Image from "@tiptap/extension-image";
import Highlight from "@tiptap/extension-highlight";
import TextAlign from "@tiptap/extension-text-align";
import Placeholder from "@tiptap/extension-placeholder";
import { Table, TableCell, TableHeader, TableRow } from "@tiptap/extension-table";
import "./richtext.css";

/**
 * The Tiptap article editor an admin/editor sees in place of a plain textarea (ported from
 * AajKaMarket, adapted to this app's controlled `{ value, onChange }` form fields).
 *
 * It emits an HTML string on every change, so the existing admin forms, the REST save routes and
 * RichContent's `.prose` render are unchanged — only the box in front of the writer is different.
 * Font size is offered as four named steps because the values are stored as inline `font-size`,
 * the one property src/lib/rich-text.ts allows.
 *
 * Whatever the toolbar can insert is also what src/lib/rich-text.ts lets through on save, so the
 * two files are deliberately kept in step. Anything else (a pasted `<iframe>`, someone else's
 * image, a `javascript:` link) is dropped instead of silently stored.
 */

type Props = {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minHeight?: number;
  /** Which /api/upload folder an inline picture goes into; the server keeps a fixed list. */
  folder?: string;
  /** Heading/label field: hide block controls because its public home is an existing h1/h2/p/a. */
  inline?: boolean;
};

const FONT_SIZES: { label: string; value: string | null }[] = [
  { label: "Chhota", value: "0.85rem" },
  { label: "Normal", value: null },
  { label: "Bada", value: "1.2rem" },
  { label: "Bahut bada", value: "1.5rem" },
];

const BTN =
  "min-w-8 rounded px-2 py-1 text-sm leading-6 transition disabled:cursor-wait disabled:bg-gray-100 disabled:text-gray-400 cursor-pointer";

function Btn({
  onClick,
  active,
  title,
  disabled,
  children,
}: {
  onClick: () => void;
  active?: boolean;
  title: string;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={title}
      disabled={disabled}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
      className={`${BTN} ${active ? "bg-brand text-white" : "bg-white text-ink hover:bg-soft"}`}
    >
      {children}
    </button>
  );
}

function Sep() {
  return <span className="mx-1 h-5 w-px bg-line-dark" />;
}

function Toolbar({ editor, inline }: { editor: Editor; inline: boolean }) {
  const currentSize = editor.getAttributes("textStyle").fontSize as string | undefined;

  function setLink() {
    const previous = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt("Link ka URL (https://…)", previous ?? "https://");
    if (url === null) return;
    if (url.trim() === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: url.trim() }).run();
  }

  return (
    <div className="flex flex-wrap items-center gap-1 rounded-t-lg border border-line-dark bg-soft px-2 py-1.5">
      <Btn title="Bold" active={editor.isActive("bold")} onClick={() => editor.chain().focus().toggleBold().run()}>
        <strong>B</strong>
      </Btn>
      <Btn title="Italic" active={editor.isActive("italic")} onClick={() => editor.chain().focus().toggleItalic().run()}>
        <em>I</em>
      </Btn>
      <Btn title="Underline" active={editor.isActive("underline")} onClick={() => editor.chain().focus().toggleUnderline().run()}>
        <u>U</u>
      </Btn>
      <Btn title="Strikethrough" active={editor.isActive("strike")} onClick={() => editor.chain().focus().toggleStrike().run()}>
        <s>S</s>
      </Btn>
      <Sep />
      <Btn title="Highlight" active={editor.isActive("highlight")} onClick={() => editor.chain().focus().toggleHighlight().run()}>
        <span className="rounded bg-yellow-200 px-1 text-gray-800">A</span>
      </Btn>
      <Btn title="Inline code" active={editor.isActive("code")} onClick={() => editor.chain().focus().toggleCode().run()}>
        {"</>"}
      </Btn>
      {!inline && (
        <Btn title="Code block" active={editor.isActive("codeBlock")} onClick={() => editor.chain().focus().toggleCodeBlock().run()}>
          {"{}"}
        </Btn>
      )}
      {!inline && (
        <>
          <Sep />
          <Btn title="Left align" active={editor.isActive({ textAlign: "left" })} onClick={() => editor.chain().focus().toggleTextAlign("left").run()}>
            ⯇
          </Btn>
          <Btn title="Center align" active={editor.isActive({ textAlign: "center" })} onClick={() => editor.chain().focus().toggleTextAlign("center").run()}>
            ≡
          </Btn>
          <Btn title="Right align" active={editor.isActive({ textAlign: "right" })} onClick={() => editor.chain().focus().toggleTextAlign("right").run()}>
            ⯈
          </Btn>
          <Btn title="Justify" active={editor.isActive({ textAlign: "justify" })} onClick={() => editor.chain().focus().toggleTextAlign("justify").run()}>
            ⇹
          </Btn>
        </>
      )}
      <label className="flex items-center gap-1 text-xs text-muted">
        Size
        <select
          className="rounded border border-line-dark bg-white px-1 py-0.5 text-xs text-ink cursor-pointer"
          value={currentSize ?? ""}
          onChange={(event) => {
            const picked = FONT_SIZES.find((size) => (size.value ?? "") === event.target.value);
            const chain = editor.chain().focus();
            if (!picked || picked.value === null) chain.unsetFontSize().run();
            else chain.setFontSize(picked.value).run();
          }}
        >
          {FONT_SIZES.map((size) => (
            <option key={size.label} value={size.value ?? ""}>
              {size.label}
            </option>
          ))}
        </select>
      </label>
      {!inline && (
        <>
          <Sep />
          <Btn title="Heading" active={editor.isActive("heading", { level: 2 })} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>
            H2
          </Btn>
          <Btn title="Sub-heading" active={editor.isActive("heading", { level: 3 })} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}>
            H3
          </Btn>
          <Btn title="Normal paragraph" active={editor.isActive("paragraph")} onClick={() => editor.chain().focus().setParagraph().run()}>
            P
          </Btn>
          <Sep />
          <Btn title="Bullet list" active={editor.isActive("bulletList")} onClick={() => editor.chain().focus().toggleBulletList().run()}>
            • List
          </Btn>
          <Btn title="Numbered list" active={editor.isActive("orderedList")} onClick={() => editor.chain().focus().toggleOrderedList().run()}>
            1. List
          </Btn>
          <Btn title="Quote" active={editor.isActive("blockquote")} onClick={() => editor.chain().focus().toggleBlockquote().run()}>
            ❝
          </Btn>
          <Btn title="Separator line (horizontal rule)" active={editor.isActive("horizontalRule")} onClick={() => editor.chain().focus().setHorizontalRule().run()}>
            ―
          </Btn>
          <Sep />
        </>
      )}
      <Btn title="Add or edit link" active={editor.isActive("link")} onClick={setLink}>
        🔗
      </Btn>
      {editor.isActive("link") && (
        <Btn title="Remove link" onClick={() => editor.chain().focus().extendMarkRange("link").unsetLink().run()}>
          ✂ unlink
        </Btn>
      )}
      {!inline && (
        <>
          <Sep />
          <Btn title="Insert a 3×3 table with a heading row" active={editor.isActive("table")} onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}>
            ▦ Table
          </Btn>
        </>
      )}
    </div>
  );
}

/**
 * Table editing needs more than one button, so the extra controls only appear while the cursor is
 * inside a table. Cells are merged/split here rather than in the main bar to keep it short.
 */
function TableToolbar({ editor }: { editor: Editor }) {
  const c = () => editor.chain().focus();
  const items: { title: string; run: () => void; label: string; active?: boolean }[] = [
    { title: "Row upar", run: () => c().addRowBefore().run(), label: "+ row ↑" },
    { title: "Row neeche", run: () => c().addRowAfter().run(), label: "+ row ↓" },
    { title: "Column bayein", run: () => c().addColumnBefore().run(), label: "+ col ←" },
    { title: "Column dayein", run: () => c().addColumnAfter().run(), label: "+ col →" },
    { title: "Row hatao", run: () => c().deleteRow().run(), label: "− row" },
    { title: "Column hatao", run: () => c().deleteColumn().run(), label: "− col" },
    { title: "Heading row on/off", active: editor.isActive({ headerRow: true }), run: () => c().toggleHeaderRow().run(), label: "head" },
    { title: "Selected cells merge karo", run: () => c().mergeCells().run(), label: "merge" },
    { title: "Merged cell split karo", run: () => c().splitCell().run(), label: "split" },
    { title: "Table delete karo", run: () => c().deleteTable().run(), label: "✕ table" },
  ];
  return (
    <div className="flex flex-wrap items-center gap-1 border-x border-line-dark bg-blush/60 px-2 py-1.5">
      <span className="mr-1 text-[11px] font-medium uppercase tracking-wide text-brand">Table</span>
      {items.map((item) => (
        <Btn key={item.label} title={item.title} active={item.active} onClick={item.run}>
          {item.label}
        </Btn>
      ))}
      <span className="ml-1 text-[11px] text-muted">cell me click karke select karo; shift+click se range</span>
    </div>
  );
}

export default function RichTextEditor({
  value,
  onChange,
  placeholder,
  minHeight = 180,
  folder = "misc",
  inline = false,
}: Props) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [upload, setUpload] = useState<{ busy: boolean; error: string | null }>({ busy: false, error: null });
  const [source, setSource] = useState<{ open: boolean; html: string; error: string | null }>({
    open: false,
    html: "",
    error: null,
  });

  const editor = useEditor({
    // Next renders this component on the server first; Tiptap must attach only in the browser.
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3, 4] } }),
      TextStyle,
      FontSize,
      Highlight,
      TextAlign.configure({ types: ["heading", "paragraph", "blockquote"] }),
      Placeholder.configure({ placeholder: placeholder ?? "" }),
      // `allowBase64` stays false so a pasted screenshot cannot bloat the document; the upload
      // button is the only way a picture gets here, and src/lib/rich-text.ts only keeps our own URL.
      Image.configure({ allowBase64: false }),
      Table,
      TableRow,
      TableHeader,
      TableCell,
    ],
    content: value || "",
    editorProps: {
      attributes: {
        class: `prose iposure-editor-body max-w-none px-4 py-3 text-[15px] leading-relaxed text-ink`,
        "aria-label": placeholder ?? "Rich text editor",
      },
    },
    onUpdate: ({ editor: current }) => onChange(current.getHTML()),
  });

  // Keep the editor in sync with `value` only when it is not focused, so an external change
  // (switching records, a form reset) lands without clobbering the caret mid-typing.
  useEffect(() => {
    if (!editor) return;
    if (document.activeElement !== editor.view.dom && editor.getHTML() !== (value || "")) {
      editor.commands.setContent(value || "", { emitUpdate: false });
    }
  }, [editor, value]);

  /**
   * A picture is uploaded first and inserted only with the URL the server returns, so the article
   * never points at someone else's file. Hotlinking is exactly how an image copyright claim
   * reaches a site, which is why there is no "paste an image URL" field here on purpose.
   */
  async function handleImagePick(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = ""; // let the same file be picked again after a failure
    if (!file || !editor) return;
    setUpload({ busy: true, error: null });
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", folder);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const json = (await res.json().catch(() => null)) as { url?: string; error?: string } | null;
      if (!res.ok || !json?.url) {
        setUpload({ busy: false, error: json?.error ?? `Upload fail ho gaya (HTTP ${res.status}).` });
        return;
      }
      const alt = window.prompt("Image ka alt text — Google aur screen-reader isi ko padhte hain", file.name.replace(/\.[a-z0-9]+$/i, ""));
      editor.chain().focus().setImage({ src: json.url, alt: (alt ?? "").trim() }).run();
      setUpload({ busy: false, error: null });
    } catch {
      setUpload({ busy: false, error: "Upload request bheji hi nahi ja saka — ek baar aur try karo." });
    }
  }

  /**
   * The source view is for fixing markup the toolbar cannot reach (an extra `<br>`, a stray span),
   * not for arbitrary HTML: `setContent` runs the string through the editor schema and
   * src/lib/rich-text.ts filters it again on save, so anything outside that list is dropped.
   */
  function toggleSource() {
    if (!editor) return;
    if (!source.open) {
      setSource({ open: true, html: editor.getHTML(), error: null });
      return;
    }
    const previous = editor.getHTML();
    const typed = source.html.trim();
    editor.commands.setContent(typed, { emitUpdate: false });
    const parsed = editor.getHTML();
    if (parsed === "<p></p>" && typed !== "" && typed !== "<p></p>") {
      editor.commands.setContent(previous, { emitUpdate: false });
      onChange(previous);
      setSource((s) => ({ ...s, error: "Yeh HTML editor me load nahi hua — tags check karo. Purana content wapas aa gaya, kuch kho nahi." }));
      return;
    }
    onChange(parsed);
    setSource({ open: false, html: "", error: null });
  }

  const inTable = Boolean(editor?.isActive("table"));

  return (
    <div className="w-full rounded-lg border border-line-dark bg-white overflow-hidden focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/15">
      {editor && <Toolbar editor={editor} inline={inline} />}
      {editor && (
        <div className="flex flex-wrap items-center gap-1 border-x border-line-dark bg-soft px-2 py-1.5">
          {!inline && (
            <>
              <input
                ref={fileInput}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImagePick}
                aria-label="Add karne wali image"
              />
              <Btn title="Apni image upload karke add karo (JPG, PNG, WebP, GIF, AVIF — 3 MB tak)" disabled={upload.busy} onClick={() => fileInput.current?.click()}>
                {upload.busy ? "⏳ upload…" : "🖼 Image"}
              </Btn>
              {editor.isActive("image") && (
                <>
                  <Btn
                    title="Image ka alt text badlo"
                    onClick={() => {
                      const current = editor.getAttributes("image").alt as string | undefined;
                      const alt = window.prompt("Image ka alt text", current ?? "");
                      if (alt === null) return;
                      editor.chain().focus().updateAttributes("image", { alt: alt.trim() }).run();
                    }}
                  >
                    alt
                  </Btn>
                  <Btn title="Image hatao" onClick={() => editor.chain().focus().deleteSelection().run()}>
                    ✕ image
                  </Btn>
                </>
              )}
              <Sep />
            </>
          )}
          <Btn title="Undo" onClick={() => editor.chain().focus().undo().run()}>
            ↶
          </Btn>
          <Btn title="Redo" onClick={() => editor.chain().focus().redo().run()}>
            ↷
          </Btn>
          <Btn title="Clear formatting" onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().run()}>
            ✕ fmt
          </Btn>
          {!inline && (
            <>
              <Sep />
              <Btn title="HTML source dekho aur seedha edit karo" active={source.open} onClick={toggleSource}>
                {"<html>"}
              </Btn>
            </>
          )}
          {upload.error && <span className="ml-1 text-[11px] text-loss">{upload.error}</span>}
        </div>
      )}
      {editor && inTable && !source.open && <TableToolbar editor={editor} />}
      <div className={`bg-white ${source.open ? "hidden" : ""}`}>
        <EditorContent editor={editor} style={{ minHeight }} />
      </div>
      {source.open && (
        <div className="border-x border-line-dark bg-white px-2 py-2">
          <textarea
            value={source.html}
            spellCheck={false}
            onChange={(event) => {
              const html = event.target.value;
              setSource((s) => ({ ...s, html }));
              // What he types is what gets saved, even if the form is submitted from this view.
              onChange(html);
            }}
            rows={14}
            aria-label="HTML source"
            className="w-full rounded border border-line-dark bg-navy px-3 py-2 font-mono text-xs leading-5 text-gray-100 focus:border-brand focus:outline-none"
          />
          <div className="mt-1 flex items-center gap-2">
            <button
              type="button"
              onClick={toggleSource}
              className="rounded bg-brand px-3 py-1 text-xs font-medium text-white hover:bg-brand-dark cursor-pointer"
            >
              Editor me wapas jao
            </button>
            {source.error && <span className="text-[11px] text-loss">{source.error}</span>}
          </div>
        </div>
      )}
      <p className="border-t border-line px-3 py-1.5 text-[11px] text-muted">
        {inline
          ? "Bold, italic, highlight, font size ya link yahan se style karo."
          : "Formatting isi box se save hoti hai. Paste karne par sirf safe formatting rehti hai. Image sirf apni upload hoti hai (dusre ki site ka link save nahi hota), aur HTML source me bhi wahi tags chalte hain jo yahan toolbar banata hai."}
      </p>
    </div>
  );
}
