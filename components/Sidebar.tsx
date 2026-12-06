"use client";

import { useState, type ReactNode } from "react";
import { FileText, GraduationCap, PanelLeftClose, Plus, Trash2 } from "lucide-react";
import type { CumlaudeDoc } from "@/lib/types";
import { formatRelative } from "@/lib/storage";

interface Props {
  docs: CumlaudeDoc[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onCreate: () => void;
  onDelete: (id: string) => void;
  onClose: () => void;
  outline?: ReactNode;
}

export function Sidebar({ docs, activeId, onSelect, onCreate, onDelete, onClose, outline }: Props) {
  const [view, setView] = useState<"docs" | "outline">("docs");
  const sorted = [...docs].sort((a, b) => b.updatedAt - a.updatedAt);
  return (
    <aside
      data-testid="sidebar"
      className="flex h-full w-[260px] shrink-0 flex-col border-r border-secondary/70 bg-mist"
    >
      <div className="flex items-center justify-between px-4 pb-3 pt-4">
        <div className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary text-white shadow-sm">
            <GraduationCap size={17} strokeWidth={2} />
          </span>
          <div className="leading-tight">
            <div className="font-display text-[17px] font-semibold tracking-tight text-ink">Cumlaude AI</div>
            <div className="text-[11px] text-slate-500">Asisten penulisan akademik</div>
          </div>
        </div>
        <button
          onClick={onClose}
          className="rounded-md p-1.5 text-slate-400 transition hover:bg-slate-200/60 hover:text-slate-700"
          aria-label="Tutup sidebar"
          title="Tutup sidebar"
        >
          <PanelLeftClose size={17} />
        </button>
      </div>

      <div className="px-3">
        <button
          onClick={onCreate}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-3 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-primary-dark active:scale-[0.99]"
        >
          <Plus size={16} /> Dokumen Baru
        </button>
      </div>

      <div className="mx-3 mt-4 flex gap-1 rounded-lg bg-slate-200/50 p-0.5" role="tablist">
        {(
          [
            ["docs", "Naskah"],
            ["outline", "Outline"],
          ] as const
        ).map(([k, l]) => (
          <button
            key={k}
            role="tab"
            data-testid={`side-${k}`}
            aria-selected={view === k}
            onClick={() => setView(k)}
            className={`flex-1 rounded-md py-1.5 text-[12.5px] font-medium transition ${view === k ? "bg-white text-ink shadow-[0_1px_2px_rgba(0,0,0,0.06)]" : "text-slate-500 hover:text-slate-800"}`}
          >
            {l}
          </button>
        ))}
      </div>
      {view === "outline" ? (
        <div className="mt-3 flex-1 overflow-y-auto">{outline}</div>
      ) : (
      <nav className="mt-3 flex-1 overflow-y-auto px-2 pb-4" aria-label="Daftar dokumen">
        {sorted.length === 0 && (
          <p className="px-2 py-6 text-center text-sm text-slate-400">Belum ada dokumen.</p>
        )}
        <ul className="space-y-0.5">
          {sorted.map((doc) => {
            const active = doc.id === activeId;
            return (
              <li key={doc.id} className="group relative">
                <button
                  data-testid="doc-item"
                  onClick={() => onSelect(doc.id)}
                  className={`flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 pr-9 text-left transition ${
                    active ? "bg-white shadow-[0_1px_2px_rgba(0,0,0,0.06)] ring-1 ring-secondary/70" : "hover:bg-highlight/15"
                  }`}
                >
                  <FileText size={15} className={`mt-0.5 shrink-0 ${active ? "text-accent" : "text-slate-400"}`} />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-slate-800">
                      {doc.title.trim() || "Tanpa judul"}
                    </span>
                    <span className="block text-xs text-slate-400">{formatRelative(doc.updatedAt)}</span>
                  </span>
                </button>
                <button
                  data-testid="doc-delete"
                  onClick={() => onDelete(doc.id)}
                  className="absolute right-1.5 top-2 rounded-md p-1.5 text-slate-400 opacity-0 transition hover:bg-red-50 hover:text-red-600 focus:opacity-100 group-hover:opacity-100"
                  aria-label={`Hapus ${doc.title || "dokumen"}`}
                  title="Hapus dokumen"
                >
                  <Trash2 size={14} />
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
      )}
      <div className="border-t border-secondary/70 px-4 py-3 text-[11px] leading-relaxed text-slate-400">
        Tersimpan otomatis di browser ini.
      </div>
    </aside>
  );
}
