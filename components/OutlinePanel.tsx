"use client";

import type { Editor } from "@tiptap/react";
import { useEditorState } from "@tiptap/react";
import { ListTree } from "lucide-react";

interface Heading {
  level: number;
  text: string;
  pos: number;
  words: number;
}

const count = (t: string) => (t.trim() ? t.trim().split(/\s+/).length : 0);

/** Peta bab dan subbab naskah: klik untuk loncat, jumlah kata per bagian. */
export function OutlinePanel({ editor }: { editor: Editor }) {
  const { heads, active } = useEditorState({
    editor,
    selector: ({ editor: e }) => {
      const heads: Heading[] = [];
      e.state.doc.forEach((node, offset) => {
        if (node.type.name === "heading") heads.push({ level: node.attrs.level, text: node.textContent.trim(), pos: offset, words: 0 });
        else if (heads.length) heads[heads.length - 1].words += count(node.textContent);
      });
      // Jumlah kata bab = isi bab + semua subbabnya.
      for (let i = 0; i < heads.length; i++) {
        if (heads[i].level !== 2) continue;
        for (let j = i + 1; j < heads.length && heads[j].level > 2; j++) heads[i].words += heads[j].words;
      }
      const at = e.state.selection.from;
      let active = -1;
      heads.forEach((h, i) => h.pos < at && (active = i));
      return { heads, active };
    },
    equalityFn: (a, b) => JSON.stringify(a) === JSON.stringify(b),
  });

  const jump = (h: Heading) => {
    editor.chain().focus().setTextSelection(h.pos + 1).run();
    const dom = editor.view.nodeDOM(h.pos) as HTMLElement | null;
    dom?.scrollIntoView({ block: "start", behavior: "smooth" });
  };

  if (heads.length === 0) {
    return (
      <div className="px-4 py-8 text-center" data-testid="outline-empty">
        <span className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-white text-slate-400 ring-1 ring-secondary/70">
          <ListTree size={17} />
        </span>
        <p className="mx-auto mt-3 max-w-[200px] text-[12.5px] leading-relaxed text-slate-500">
          Belum ada judul bab. Pilih &quot;Judul bab&quot; di toolbar, atau buat kerangka dari panel awal.
        </p>
      </div>
    );
  }

  return (
    <ul className="space-y-px px-2 pb-4" data-testid="outline">
      {heads.map((h, i) => (
        <li key={`${h.pos}-${i}`}>
          <button
            data-testid="outline-item"
            data-level={h.level}
            onClick={() => jump(h)}
            className={`flex w-full items-baseline gap-2 rounded-md py-1.5 pr-2 text-left transition ${h.level === 3 ? "pl-6" : "pl-2.5"} ${
              i === active ? "bg-white text-primary shadow-[0_1px_2px_rgba(0,0,0,0.05)] ring-1 ring-secondary/70" : "text-slate-700 hover:bg-highlight/15"
            }`}
          >
            <span className={`min-w-0 flex-1 truncate ${h.level === 2 ? "text-[13px] font-semibold" : "text-[12.5px]"}`}>{h.text || "Tanpa judul"}</span>
            <span className="shrink-0 text-[11px] tabular-nums text-slate-500">{h.words.toLocaleString("id-ID")}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
