"use client";

import type { Editor } from "@tiptap/react";
import { useEditorState } from "@tiptap/react";
import { useRef } from "react";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Columns3,
  ImagePlus,
  Sigma,
  Italic,
  List,
  ListOrdered,
  Redo2,
  Rows3,
  Table2,
  TextQuote,
  Trash2,
  Underline,
  Undo2,
} from "lucide-react";

function Tool({
  label,
  active,
  disabled,
  onClick,
  children,
  testId,
}: {
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;
  testId?: string;
}) {
  return (
    <button
      type="button"
      data-testid={testId}
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={`grid h-8 min-w-8 place-items-center rounded-md px-1.5 transition disabled:opacity-35 ${
        active ? "bg-accent-soft text-primary" : "text-slate-600 hover:bg-slate-100 hover:text-ink"
      }`}
    >
      {children}
    </button>
  );
}

const Sep = () => <span className="mx-1 h-5 w-px shrink-0 bg-secondary" aria-hidden="true" />;

/** Toolbar tetap di atas kertas: gaya teks, daftar, tabel, perataan, undo/redo. */
export function EditorToolbar({
  editor,
  onImage,
  onFormula,
}: {
  editor: Editor;
  onImage?: (file: File) => void;
  onFormula?: () => void;
}) {
  const imgRef = useRef<HTMLInputElement>(null);
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      block: e.isActive("heading", { level: 2 }) ? "h2" : e.isActive("heading", { level: 3 }) ? "h3" : "p",
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      underline: e.isActive("underline"),
      bullet: e.isActive("bulletList"),
      ordered: e.isActive("orderedList"),
      quote: e.isActive("blockquote"),
      table: e.isActive("table"),
      align: (["left", "center", "right", "justify"] as const).find((a) => e.isActive({ textAlign: a })) ?? "left",
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
    }),
  });
  const c = () => editor.chain().focus();

  return (
    <div
      data-testid="editor-toolbar"
      role="toolbar"
      aria-label="Format naskah"
      className="flex items-center gap-0.5 overflow-x-auto rounded-xl border border-secondary/80 bg-white/95 px-1.5 py-1 shadow-[0_1px_2px_rgba(7,9,10,0.04)] backdrop-blur [scrollbar-width:none]"
    >
      <select
        data-testid="tool-block"
        aria-label="Gaya teks"
        value={s.block}
        onChange={(e) => {
          const v = e.target.value;
          if (v === "p") c().setParagraph().run();
          else c().setHeading({ level: v === "h2" ? 2 : 3 }).run();
        }}
        className="h-8 shrink-0 rounded-md bg-transparent px-1.5 text-[13px] font-medium text-slate-700 outline-none hover:bg-slate-100"
      >
        <option value="p">Teks biasa</option>
        <option value="h2">Judul bab</option>
        <option value="h3">Subjudul</option>
      </select>
      <Sep />
      <Tool testId="tool-bold" label="Tebal" active={s.bold} onClick={() => c().toggleBold().run()}>
        <Bold size={15} />
      </Tool>
      <Tool testId="tool-italic" label="Miring" active={s.italic} onClick={() => c().toggleItalic().run()}>
        <Italic size={15} />
      </Tool>
      <Tool testId="tool-underline" label="Garis bawah" active={s.underline} onClick={() => c().toggleUnderline().run()}>
        <Underline size={15} />
      </Tool>
      <Sep />
      <Tool testId="tool-bullet" label="Daftar berpoin" active={s.bullet} onClick={() => c().toggleBulletList().run()}>
        <List size={16} />
      </Tool>
      <Tool testId="tool-ordered" label="Daftar bernomor" active={s.ordered} onClick={() => c().toggleOrderedList().run()}>
        <ListOrdered size={16} />
      </Tool>
      <Tool testId="tool-quote" label="Kutipan blok" active={s.quote} onClick={() => c().toggleBlockquote().run()}>
        <TextQuote size={16} />
      </Tool>
      <Sep />
      {(
        [
          ["left", "Rata kiri", AlignLeft],
          ["center", "Rata tengah", AlignCenter],
          ["right", "Rata kanan", AlignRight],
          ["justify", "Rata kiri-kanan", AlignJustify],
        ] as const
      ).map(([a, label, Icon]) => (
        <Tool key={a} testId={`tool-align-${a}`} label={label} active={s.align === a} onClick={() => c().setTextAlign(a).run()}>
          <Icon size={15} />
        </Tool>
      ))}
      <Sep />
      <Tool testId="tool-table" label="Sisipkan tabel 3×3" active={s.table} onClick={() => c().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}>
        <Table2 size={16} />
      </Tool>
      {s.table && (
        <>
          <Tool testId="tool-row" label="Tambah baris" onClick={() => c().addRowAfter().run()}>
            <Rows3 size={15} />
          </Tool>
          <Tool testId="tool-col" label="Tambah kolom" onClick={() => c().addColumnAfter().run()}>
            <Columns3 size={15} />
          </Tool>
          <Tool testId="tool-table-delete" label="Hapus tabel" onClick={() => c().deleteTable().run()}>
            <Trash2 size={15} />
          </Tool>
        </>
      )}
      <Sep />
      {onImage && (
        <>
          <Tool testId="tool-image" label="Sisipkan gambar" onClick={() => imgRef.current?.click()}>
            <ImagePlus size={16} />
          </Tool>
          <input
            ref={imgRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            hidden
            data-testid="tool-image-input"
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (f) onImage(f);
            }}
          />
        </>
      )}
      {onFormula && (
        <Tool testId="tool-formula" label="Sisipkan rumus" onClick={onFormula}>
          <Sigma size={16} />
        </Tool>
      )}
      <span className="ml-auto" />
      <Tool testId="tool-undo" label="Urungkan" disabled={!s.canUndo} onClick={() => c().undo().run()}>
        <Undo2 size={15} />
      </Tool>
      <Tool testId="tool-redo" label="Ulangi" disabled={!s.canRedo} onClick={() => c().redo().run()}>
        <Redo2 size={15} />
      </Tool>
    </div>
  );
}
