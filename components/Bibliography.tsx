"use client";

import type { Work } from "@/lib/types";
import { apaReference, sortKey } from "@/lib/citation";

export function Bibliography({ works }: { works: Work[] }) {
  if (works.length === 0) return null;
  const sorted = [...works].sort((a, b) => sortKey(a).localeCompare(sortKey(b), "id"));
  return (
    <section data-testid="bibliography" className="mt-14 border-t border-secondary/70 pt-8" contentEditable={false}>
      <h2 className="font-display text-xl font-semibold tracking-tight text-ink">Daftar Pustaka</h2>
      <ol className="mt-4 space-y-3">
        {sorted.map((w) => {
          const ref = apaReference(w);
          return (
            <li key={w.id} data-testid="bib-entry" className="pl-8 -indent-8 font-serif text-[15px] leading-relaxed text-slate-700">
              {ref.lead}
              {ref.venue && (
                <>
                  {" "}
                  <em>{ref.venue}</em>.
                </>
              )}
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
            </li>
          );
        })}
      </ol>
    </section>
  );
}
