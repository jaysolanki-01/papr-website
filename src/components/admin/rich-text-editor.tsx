"use client";

import { useRef, useState } from "react";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import { Bold, Code2, Heading2, Heading3, ImagePlus, Italic, Link2, List, ListOrdered, Quote, Redo2, Undo2 } from "lucide-react";
import { uploadImage } from "@/lib/admin/media";
import { cn } from "@/lib/utils";

function Btn({ label, active, disabled, onClick, children }: { label: string; active?: boolean; disabled?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-label={label} title={label} aria-pressed={active} disabled={disabled} onClick={onClick}
      className={cn("grid size-9 place-items-center rounded-lg text-muted hover:text-white disabled:opacity-30", active && "bg-white/10 text-white")}>
      {children}
    </button>
  );
}

function Toolbar({ editor }: { editor: Editor }) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e.isActive("bold"), italic: e.isActive("italic"), h2: e.isActive("heading", { level: 2 }), h3: e.isActive("heading", { level: 3 }),
      ul: e.isActive("bulletList"), ol: e.isActive("orderedList"), quote: e.isActive("blockquote"), code: e.isActive("codeBlock"), link: e.isActive("link"),
      canUndo: e.can().undo(), canRedo: e.can().redo(),
    }),
  });

  function setLink() {
    const prev = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt("Link address (leave empty to remove)", prev ?? "https://");
    if (url === null) return;
    if (url.trim() === "") return void editor.chain().focus().extendMarkRange("link").unsetLink().run();
    if (!/^(https?:\/\/|mailto:|\/)/.test(url)) return setError("Links must start with https://, mailto: or /");
    setError(null);
    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  }

  async function onImage(file?: File) {
    if (!file) return;
    try {
      setError(null);
      const src = await uploadImage(file);
      const alt = window.prompt("Describe the image for screen readers", "") ?? "";
      editor.chain().focus().setImage({ src, alt }).run();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div role="toolbar" aria-label="Formatting" className="flex flex-wrap items-center gap-0.5 border-b border-border p-1.5">
      <Btn label="Bold" active={s.bold} onClick={() => editor.chain().focus().toggleBold().run()}><Bold size={16} /></Btn>
      <Btn label="Italic" active={s.italic} onClick={() => editor.chain().focus().toggleItalic().run()}><Italic size={16} /></Btn>
      <Btn label="Heading 2" active={s.h2} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}><Heading2 size={16} /></Btn>
      <Btn label="Heading 3" active={s.h3} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}><Heading3 size={16} /></Btn>
      <Btn label="Bulleted list" active={s.ul} onClick={() => editor.chain().focus().toggleBulletList().run()}><List size={16} /></Btn>
      <Btn label="Numbered list" active={s.ol} onClick={() => editor.chain().focus().toggleOrderedList().run()}><ListOrdered size={16} /></Btn>
      <Btn label="Quote" active={s.quote} onClick={() => editor.chain().focus().toggleBlockquote().run()}><Quote size={16} /></Btn>
      <Btn label="Code block" active={s.code} onClick={() => editor.chain().focus().toggleCodeBlock().run()}><Code2 size={16} /></Btn>
      <Btn label="Link" active={s.link} onClick={setLink}><Link2 size={16} /></Btn>
      <input ref={fileRef} type="file" accept="image/*" className="sr-only" tabIndex={-1} onChange={(e) => onImage(e.target.files?.[0])} />
      <Btn label="Insert image" onClick={() => fileRef.current?.click()}><ImagePlus size={16} /></Btn>
      <span className="mx-1 h-5 w-px bg-border" aria-hidden />
      <Btn label="Undo" disabled={!s.canUndo} onClick={() => editor.chain().focus().undo().run()}><Undo2 size={16} /></Btn>
      <Btn label="Redo" disabled={!s.canRedo} onClick={() => editor.chain().focus().redo().run()}><Redo2 size={16} /></Btn>
      {error && <span role="alert" className="ml-2 text-xs text-accent">{error}</span>}
    </div>
  );
}

export function RichTextEditor({ value, onChange }: { value: string; onChange: (html: string) => void }) {
  const editor = useEditor({
    extensions: [StarterKit.configure({ heading: { levels: [2, 3] }, link: { openOnClick: false, autolink: true } }), Image],
    content: value,
    immediatelyRender: false,
    onUpdate: ({ editor: e }) => onChange(e.isEmpty ? "" : e.getHTML()),
    editorProps: { attributes: { class: "prose-papr min-h-[360px] px-4 py-4 focus:outline-none", "aria-label": "Article body", role: "textbox", "aria-multiline": "true" } },
  });
  return (
    <div className="overflow-hidden rounded-lg border border-border bg-black focus-within:border-accent">
      {editor && <Toolbar editor={editor} />}
      <EditorContent editor={editor} />
    </div>
  );
}
