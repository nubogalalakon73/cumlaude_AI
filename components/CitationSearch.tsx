"use client";

import { useEffect, useRef, useState } from "react";
import { BookOpen, Check, Loader2, Plus, Search } from "lucide-react";
import type { Work } from "@/lib/types";
import { searchOpenAlex } from "@/lib/citation";
import { inText, type CiteStyle } from "@/lib/styles";

interface Props {
  onInsert: (work: Work) => void;
  citedIds: string[];
  seedQuery: { text: string; nonce: number } | null;
  style?: CiteStyle;
}

export function CitationSearch({ onInsert, citedIds, seedQuery, style = "apa" }: Props) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Work[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function run(q: string) {
    const term = q.trim();
    if (!term) return;
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setLoading(true);
    setError(null);
    try {
      const works = await searchOpenAlex(term, ctrl.signal);
      setResults(works);
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
      setError("Pencarian gagal. Periksa koneksi internet lalu coba lagi.");
      setResults(null);
    } finally {
      if (abortRef.current === ctrl) setLoading(false);
    }
  }

  useEffect(() => {
    if (!seedQuery) return;
    const text = seedQuery.text.split(/\s+/).slice(0, 12).join(" ");
    setQuery(text);
    inputRef.current?.focus();
    if (text) void run(text);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seedQuery?.nonce]);

  return (
    <div className="flex h-full flex-col">
      <form
        className="px-4 pt-4"
        onSubmit={(e) => {
          e.preventDefault();
          void run(query);
        }}
      >
        <label className="relative block">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            ref={inputRef}
            data-testid="citation-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari artikel ilmiah…"
            className="w-full rounded-lg border border-secondary/70 bg-white py-2.5 pl-9 pr-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-accent/50 focus:ring-4 focus:ring-accent/10"
          />
        </label>
        <p className="mt-2 text-[11px] text-slate-500">Sumber: OpenAlex, lebih dari 250 juta karya ilmiah terbuka.</p>
      </form>

      <div className="mt-3 flex-1 overflow-y-auto px-4 pb-4" data-testid="citation-results">
        {loading && (
          <div className="flex items-center gap-2 py-8 text-sm text-slate-500">
            <Loader2 size={15} className="animate-spin" /> Mencari di OpenAlex…
          </div>
        )}
        {!loading && error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        {!loading && !error && results === null && (
          <div className="mt-6 text-center">
            <span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-accent-soft text-accent">
              <BookOpen size={19} />
            </span>
            <p className="mt-3 text-sm font-medium text-slate-700">Temukan rujukan yang kredibel</p>
            <p className="mx-auto mt-1 max-w-[240px] text-xs leading-relaxed text-slate-500">
              Ketik topik atau kata kunci. Sitasi masuk di posisi kursor, daftar pustaka tersusun sendiri.
            </p>
          </div>
        )}
        {!loading && results && results.length === 0 && (
          <p className="py-8 text-center text-sm text-slate-500">Tidak ada hasil. Coba kata kunci lain.</p>
        )}
        {!loading && results && results.length > 0 && (
          <ul className="space-y-2.5">
            {results.map((w) => {
              const cited = citedIds.includes(w.id);
              return (
                <li key={w.id} data-testid="citation-card" className="rounded-xl border border-secondary/70 bg-white p-3.5 transition hover:border-slate-300 hover:shadow-sm">
                  <h3 className="text-[13.5px] font-semibold leading-snug text-slate-800">{w.title}</h3>
                  <p className="mt-1 text-xs text-slate-500">
                    {w.authors[0] ?? "Penulis tidak diketahui"}
                    {w.authors.length > 1 && " dkk."} · {w.year ?? "t.t."}
                    {w.venue && <span className="text-slate-500"> · {w.venue}</span>}
                  </p>
                  {w.abstract && <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-slate-600">{w.abstract}</p>}
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <code className="truncate rounded bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-500">{inText(w, style, { n: citedIds.includes(w.id) ? citedIds.indexOf(w.id) + 1 : citedIds.length + 1 })}</code>
                    <button
                      data-testid="insert-citation"
                      onClick={() => onInsert(w)}
                      className="flex shrink-0 items-center gap-1 rounded-md bg-accent px-2.5 py-1.5 text-xs font-medium text-white transition hover:bg-primary-dark active:scale-[0.98]"
                    >
                      {cited ? <Check size={13} /> : <Plus size={13} />} Sisipkan Sitasi
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
