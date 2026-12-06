"use client";

import type { Editor } from "@tiptap/react";
import { BubbleMenu } from "@tiptap/react/menus";
import { Bold, Heading2, Italic, Loader2, Quote, Sparkles, Wand2 } from "lucide-react";

interface Props {
  editor: Editor;
  busy: "paraphrase" | "expand" | null;
  onParaphrase: () => void;
  onExpand: () => void;
  onCite: () => void;
}

function Btn({
  label,
  active,
  onClick,
  disabled,
  children,
  testId,
}: {
  label: string;
  active?: boolean;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
  testId?: string;
}) {
  return (
    <button
      type="button"
      data-testid={testId}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      disabled={disabled}
      title={label}
      aria-label={label}
      className={`flex h-8 items-center gap-1.5 rounded-md px-2 text-[13px] font-medium transition disabled:opacity-50 ${
        active ? "bg-white/15 text-white" : "text-slate-200 hover:bg-white/10 hover:text-white"
      }`}
    >
      {children}
    </button>
  );
}

export function SelectionToolbar({ editor, busy, onParaphrase, onExpand, onCite }: Props) {
  return (
    <BubbleMenu
      editor={editor}
      options={{ placement: "top", offset: 8 }}
      shouldShow={({ editor: ed, state }) => {
        const { empty } = state.selection;
        return !empty && ed.isEditable && ed.view.hasFocus() || (!empty && busy !== null);
      }}
    >
      <div
        data-testid="selection-toolbar"
        className="flex items-center gap-0.5 rounded-lg bg-ink p-1 shadow-xl shadow-black/20 ring-1 ring-black/10"
      >
        <Btn testId="tb-bold" label="Tebal" active={editor.isActive("bold")} onClick={() => editor.chain().focus().toggleBold().run()}>
          <Bold size={15} />
        </Btn>
        <Btn testId="tb-italic" label="Miring" active={editor.isActive("italic")} onClick={() => editor.chain().focus().toggleItalic().run()}>
          <Italic size={15} />
        </Btn>
        <Btn
          testId="tb-heading"
          label="Judul bagian"
          active={editor.isActive("heading", { level: 2 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        >
          <Heading2 size={15} />
        </Btn>
        <span className="mx-1 h-5 w-px bg-white/15" />
        <Btn testId="tb-paraphrase" label="Parafrase" onClick={onParaphrase} disabled={busy !== null}>
          {busy === "paraphrase" ? <Loader2 size={14} className="animate-spin" /> : <Wand2 size={14} />}
          Parafrase
        </Btn>
        <Btn testId="tb-expand" label="Perluas Argumen" onClick={onExpand} disabled={busy !== null}>
          {busy === "expand" ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
          Perluas
        </Btn>
        <Btn testId="tb-cite" label="Sisipkan Sitasi" onClick={onCite} disabled={busy !== null}>
          <Quote size={14} />
          Sitasi
        </Btn>
      </div>
    </BubbleMenu>
  );
}
