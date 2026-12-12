"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import katex from "katex";
import { Sigma, Trash2, X } from "lucide-react";

export interface MathTarget {
  latex: string;
  inline: boolean;
  /** Posisi rumus yang sedang diedit; kosong = sisipkan rumus baru */
  pos?: number;
}

const TEMPLATES: [string, string][] = [
  ["Pecahan", "\\frac{a}{b}"],
  ["Pangkat", "x^{2}"],
  ["Indeks", "x_{i}"],
  ["Akar", "\\sqrt{x}"],
  ["Jumlah", "\\sum_{i=1}^{n} x_i"],
  ["Rata-rata", "\\bar{x} = \\frac{1}{n}\\sum_{i=1}^{n} x_i"],
  ["Regresi", "Y = \\beta_0 + \\beta_1 X + \\varepsilon"],
  ["Slovin", "n = \\frac{N}{1 + N e^{2}}"],
];

export function MathDialog({
  target,
  onClose,
  onSave,
  onDelete,
}: {
  target: MathTarget;
  onClose: () => void;
  onSave: (latex: string, inline: boolean) => void;
  onDelete?: () => void;
}) {
  const [latex, setLatex] = useState(target.latex);
  const [inline, setInline] = useState(target.inline);
  const ref = useRef<HTMLTextAreaElement>(null);
  const editing = target.pos != null;

  useEffect(() => {
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const preview = useMemo(() => {
    if (!latex.trim()) return { html: "", error: "" };
    try {
      return { html: katex.renderToString(latex, { displayMode: !inline, throwOnError: true }), error: "" };
    } catch (e) {
      return { html: "", error: (e as Error).message.replace(/^KaTeX parse error:\s*/, "") };
    }
  }, [latex, inline]);

  const insertTemplate = (t: string) => {
    const el = ref.current;
    if (!el) return setLatex((v) => v + t);
    const { selectionStart: a, selectionEnd: b } = el;
    const next = latex.slice(0, a) + t + latex.slice(b);
    setLatex(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(a + t.length, a + t.length);
    });
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/40 p-4" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="math-title"
        data-testid="math-dialog"
        onMouseDown={(e) => e.stopPropagation()}
        className="w-full max-w-[540px] rounded-2xl bg-white shadow-[0_24px_60px_rgba(7,9,10,0.25)]"
      >
        <div className="flex items-center gap-2 border-b border-secondary/70 px-5 py-3.5">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-accent-soft text-primary">
            <Sigma size={16} />
          </span>
          <h2 id="math-title" className="flex-1 font-display text-[15px] font-semibold text-ink">
            {editing ? "Ubah rumus" : "Sisipkan rumus"}
          </h2>
          <button type="button" onClick={onClose} aria-label="Tutup" className="grid h-8 w-8 place-items-center rounded-lg text-slate-500 hover:bg-canvas">
            <X size={16} />
          </button>
        </div>
        <div className="space-y-4 px-5 py-4">
          <div className="flex flex-wrap gap-1.5">
            {TEMPLATES.map(([label, t]) => (
              <button
                key={label}
                type="button"
                data-testid="math-template"
                onClick={() => insertTemplate(t)}
                className="rounded-full border border-secondary/80 px-2.5 py-1 text-[12px] text-slate-600 transition hover:border-primary/40 hover:bg-accent-soft/50 hover:text-primary"
              >
                {label}
              </button>
            ))}
          </div>
          <label className="block">
            <span className="mb-1 block text-[12.5px] font-medium text-slate-600">Tulis dalam LaTeX</span>
            <textarea
              ref={ref}
              data-testid="math-input"
              value={latex}
              onChange={(e) => setLatex(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey) && latex.trim() && !preview.error) onSave(latex.trim(), inline);
              }}
              rows={3}
              spellCheck={false}
              placeholder="\frac{a}{b}"
              className="w-full resize-none rounded-lg border border-secondary/80 px-3 py-2 font-mono text-[13px] text-slate-800 outline-none focus:border-primary/50 focus:ring-4 focus:ring-primary/10"
            />
          </label>
          <div
            data-testid="math-preview"
            className="grid min-h-[72px] place-items-center overflow-x-auto rounded-lg bg-canvas px-3 py-3 text-ink"
          >
            {preview.error ? (
              <p className="text-[12.5px] text-red-600" data-testid="math-error">
                Rumus belum lengkap: {preview.error}
              </p>
            ) : preview.html ? (
              <span dangerouslySetInnerHTML={{ __html: preview.html }} />
            ) : (
              <p className="text-[12.5px] text-slate-500">Pratinjau rumus muncul di sini.</p>
            )}
          </div>
          <div className="inline-flex rounded-lg bg-canvas p-0.5 text-[12.5px]" role="radiogroup" aria-label="Letak rumus">
            {(
              [
                [false, "Baris sendiri"],
                [true, "Di dalam kalimat"],
              ] as const
            ).map(([v, label]) => (
              <button
                key={label}
                type="button"
                role="radio"
                aria-checked={inline === v}
                data-testid={v ? "math-inline" : "math-block"}
                onClick={() => setInline(v)}
                className={`rounded-md px-3 py-1.5 transition ${inline === v ? "bg-white font-medium text-primary shadow-sm" : "text-slate-500"}`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2 border-t border-secondary/70 px-5 py-3">
          {editing && onDelete && (
            <button
              type="button"
              data-testid="math-delete"
              onClick={onDelete}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-[13px] text-red-600 hover:bg-red-50"
            >
              <Trash2 size={14} /> Hapus rumus
            </button>
          )}
          <span className="flex-1" />
          <button type="button" onClick={onClose} className="rounded-lg px-3 py-2 text-[13px] text-slate-600 hover:bg-canvas">
            Batal
          </button>
          <button
            type="button"
            data-testid="math-save"
            disabled={!latex.trim() || !!preview.error}
            onClick={() => onSave(latex.trim(), inline)}
            className="rounded-lg bg-primary px-4 py-2 text-[13px] font-medium text-white transition hover:bg-primary/90 disabled:opacity-40"
          >
            {editing ? "Simpan rumus" : "Sisipkan"}
          </button>
        </div>
      </div>
    </div>
  );
}
