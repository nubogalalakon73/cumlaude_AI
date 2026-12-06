"use client";

import { useEffect, useRef, useState } from "react";
import type { Editor } from "@tiptap/react";
import { BubbleMenu } from "@tiptap/react/menus";
import {
  ArrowUp,
  Bold,
  ChevronDown,
  FileText,
  Heading2,
  Italic,
  Languages,
  ListCollapse,
  Loader2,
  Minimize2,
  PenLine,
  Quote,
  Sparkles,
  SpellCheck,
  Maximize2,
  Wand2,
  WandSparkles,
} from "lucide-react";
import type { EditAction } from "@/lib/types";

interface Props {
  editor: Editor;
  busy: string | null;
  onParaphrase: () => void;
  onExpand: () => void;
  onEdit: (action: EditAction, instruction?: string) => void;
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

const TONES: [EditAction, string][] = [
  ["academic", "Akademik"],
  ["casual", "Santai"],
  ["persuasive", "Tegas"],
];
const LANGS: [EditAction, string][] = [
  ["to-en", "Inggris"],
  ["to-id", "Indonesia"],
];
const ACTIONS: [EditAction, string, typeof Bold][] = [
  ["grammar", "Perbaiki ejaan & tata bahasa", SpellCheck],
  ["improve", "Perbaiki tulisan", PenLine],
  ["longer", "Perpanjang", Maximize2],
  ["shorter", "Perpendek", Minimize2],
  ["simplify", "Sederhanakan bahasa", ListCollapse],
  ["summary", "Tambahkan ringkasan", FileText],
];

export function SelectionToolbar({ editor, busy, onParaphrase, onExpand, onEdit, onCite }: Props) {
  const [menu, setMenu] = useState(false);
  const [ask, setAsk] = useState("");
  const menuRef = useRef(false);
  menuRef.current = menu;
  const wrapRef = useRef<HTMLDivElement>(null);

  // Tutup menu saat seleksi hilang atau klik di luar.
  useEffect(() => {
    if (!menu) return;
    const close = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setMenu(false);
    };
    const onSel = () => editor.state.selection.empty && setMenu(false);
    document.addEventListener("mousedown", close);
    editor.on("selectionUpdate", onSel);
    return () => {
      document.removeEventListener("mousedown", close);
      editor.off("selectionUpdate", onSel);
    };
  }, [menu, editor]);

  const run = (a: EditAction, instruction?: string) => {
    setMenu(false);
    setAsk("");
    onEdit(a, instruction);
  };

  const chip = (a: EditAction, label: string) => (
    <button
      key={a}
      type="button"
      data-testid={`ai-${a}`}
      onMouseDown={(e) => e.preventDefault()}
      onClick={() => run(a)}
      className="rounded-full border border-secondary px-2.5 py-0.5 text-[12.5px] text-slate-700 transition hover:border-primary hover:bg-accent-soft hover:text-primary"
    >
      {label}
    </button>
  );

  return (
    <BubbleMenu
      editor={editor}
      options={{ placement: "top", offset: 8 }}
      shouldShow={({ editor: ed, state }) => {
        const { empty } = state.selection;
        return (!empty && ed.isEditable && ed.view.hasFocus()) || (!empty && (busy !== null || menuRef.current));
      }}
    >
      <div ref={wrapRef} className="relative">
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
          <span className="mx-1 h-5 w-px bg-white/15" />
          <Btn testId="tb-ai" label="Sunting dengan AI" active={menu} onClick={() => setMenu((v) => !v)} disabled={busy !== null}>
            {busy && !["paraphrase", "expand"].includes(busy) ? <Loader2 size={14} className="animate-spin" /> : <WandSparkles size={14} />}
            AI
            <ChevronDown size={13} className={`transition ${menu ? "rotate-180" : ""}`} />
          </Btn>
        </div>

        {menu && (
          <div
            data-testid="ai-menu"
            className="absolute right-0 top-full z-50 mt-2 w-[330px] rounded-xl border border-secondary/80 bg-white p-2 text-ink shadow-[0_16px_40px_-12px_rgba(7,9,10,0.3)]"
          >
            <form
              className="flex items-center gap-1.5 rounded-lg border border-secondary bg-mist px-2 py-1 focus-within:border-primary"
              onSubmit={(e) => {
                e.preventDefault();
                if (ask.trim()) run("custom", ask.trim());
              }}
            >
              <WandSparkles size={14} className="shrink-0 text-primary" />
              <input
                data-testid="ai-ask"
                autoFocus
                value={ask}
                onChange={(e) => setAsk(e.target.value)}
                onKeyDown={(e) => e.key === "Escape" && setMenu(false)}
                placeholder="Minta AI apa saja untuk teks ini…"
                className="min-w-0 flex-1 bg-transparent py-1 text-[13px] outline-none placeholder:text-slate-400"
              />
              <button
                type="submit"
                data-testid="ai-ask-send"
                disabled={!ask.trim()}
                aria-label="Kirim perintah"
                className="grid h-6 w-6 place-items-center rounded-md bg-primary text-white disabled:bg-slate-300"
              >
                <ArrowUp size={13} />
              </button>
            </form>

            <div className="mt-2 space-y-1.5 px-1">
              <div className="flex items-center gap-1.5">
                <span className="w-[74px] shrink-0 text-[11.5px] font-semibold text-slate-500">Nada</span>
                <div className="flex flex-wrap gap-1">{TONES.map(([a, l]) => chip(a, l))}</div>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="flex w-[74px] shrink-0 items-center gap-1 text-[11.5px] font-semibold text-slate-500">
                  <Languages size={12} /> Terjemah
                </span>
                <div className="flex flex-wrap gap-1">{LANGS.map(([a, l]) => chip(a, l))}</div>
              </div>
            </div>

            <div className="my-2 h-px bg-secondary/60" />
            <ul>
              {ACTIONS.map(([a, label, Icon]) => (
                <li key={a}>
                  <button
                    type="button"
                    data-testid={`ai-${a}`}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => run(a)}
                    className="flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-[13px] text-slate-700 transition hover:bg-accent-soft hover:text-primary"
                  >
                    <Icon size={14} className="shrink-0 text-slate-400" />
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </BubbleMenu>
  );
}
