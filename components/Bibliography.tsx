"use client";

import type { Work } from "@/lib/types";
import { orderWorks, reference, STYLE_OPTIONS, type CiteStyle } from "@/lib/styles";

interface Props {
  works: Work[];
  style: CiteStyle;
  citedIds: string[];
  onStyle: (s: CiteStyle) => void;
}

export function Bibliography({ works, style, citedIds, onStyle }: Props) {
  if (works.length === 0) return null;
  const sorted = orderWorks(works, style, citedIds);
  return (
    <section data-testid="bibliography" className="mt-14 border-t border-secondary/70 pt-8" contentEditable={false}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-xl font-semibold tracking-tight text-ink">Daftar Pustaka</h2>
        <label className="flex items-center gap-2 text-[12.5px] text-slate-500">
          Gaya sitasi
          <select
            data-testid="cite-style"
            value={style}
            onChange={(e) => onStyle(e.target.value as CiteStyle)}
            className="rounded-md border border-secondary bg-white px-2 py-1 text-[13px] text-ink outline-none focus:border-primary"
          >
            {STYLE_OPTIONS.map((o) => (
              <option key={o.id} value={o.id}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <ol className="mt-4 space-y-3">
        {sorted.map((w, i) => {
          const ref = reference(w, style, i + 1);
          return (
            <li
              key={w.id}
              data-testid="bib-entry"
              className={`font-serif text-[15px] leading-relaxed text-slate-700 ${ref.marker ? "flex gap-3" : "pl-8 -indent-8"}`}
            >
              {ref.marker && <span className="shrink-0 tabular-nums">{ref.marker}</span>}
              <span>
                {ref.parts.map((p, j) => (p.italic ? <em key={j}>{p.text}</em> : <span key={j}>{p.text}</span>))}
                {ref.doi && (
                  <>
                    {" "}
                    <a
                      href={`https://doi.org/${ref.doi}`}
                      target="_blank"
                      rel="noreferrer"
                      className="break-all text-accent underline decoration-accent/30 underline-offset-2 hover:decoration-accent"
                    >
                      https://doi.org/{ref.doi}
                    </a>
                  </>
                )}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
