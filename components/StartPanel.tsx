"use client";

import { useRef, useState } from "react";
import { STYLE_OPTIONS, type CiteStyle } from "@/lib/styles";
import { ChevronDown, FileText, Loader2, RotateCcw, Sparkles, X } from "lucide-react";
import { callAi } from "@/lib/ai-client";
import { parseOutline, type OutlineItem } from "@/lib/outline";

const KINDS = ["Skripsi", "Tesis", "Disertasi", "Artikel jurnal", "Makalah", "Esai"] as const;
type Kind = (typeof KINDS)[number];
const THESIS: Kind[] = ["Skripsi", "Tesis", "Disertasi"];
const CHAPTERS = [
  { value: null, label: "Otomatis" },
  { value: 4, label: "4 bab" },
  { value: 5, label: "5 bab" },
  { value: 6, label: "6 bab" },
] as const;

interface Props {
  onUse: (title: string, items: OutlineItem[], style: CiteStyle) => void;
  onBlank: () => void;
  defaults?: { kind?: string; chapters?: number | null; style?: CiteStyle; guide?: string };
}

/** Panel awal dokumen baru: topik, jenis naskah, gaya sitasi, lalu kerangka dari AI. */
export function StartPanel({ onUse, onBlank, defaults = {} }: Props) {
  const [topic, setTopic] = useState("");
  const [kind, setKind] = useState<Kind>((KINDS as readonly string[]).includes(defaults.kind ?? "") ? (defaults.kind as Kind) : "Skripsi");
  const [chapters, setChapters] = useState<number | null>(defaults.chapters ?? null);
  const [style, setStyle] = useState<CiteStyle>(defaults.style ?? "apa");
  const [guide, setGuide] = useState(defaults.guide ?? "");
  const [guideOpen, setGuideOpen] = useState(Boolean(defaults.guide));
  const isThesis = THESIS.includes(kind);
  const [items, setItems] = useState<OutlineItem[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abort = useRef<AbortController | null>(null);

  const generate = async () => {
    if (!topic.trim() || loading) return;
    abort.current?.abort();
    const ctrl = new AbortController();
    abort.current = ctrl;
    setLoading(true);
    setError(null);
    setItems([]);
    try {
      const full = await callAi(
        {
          mode: "outline",
          text: topic.trim(),
          context: JSON.stringify({ kind, chapters: isThesis ? chapters : null, guide: guide.trim() }),
        },
        { signal: ctrl.signal, onChunk: (t) => setItems(parseOutline(t)) },
      );
      const parsed = parseOutline(full);
      if (parsed.length === 0) throw new Error("Kerangka tidak terbaca. Coba buat ulang.");
      setItems(parsed);
    } catch (e) {
      if (ctrl.signal.aborted) return;
      setError(e instanceof Error ? e.message : "Gagal membuat kerangka.");
      setItems(null);
    } finally {
      if (!ctrl.signal.aborted) setLoading(false);
    }
  };

  return (
    <section data-testid="start-panel" className="mb-8 rounded-xl border border-secondary bg-white p-5 shadow-[0_1px_2px_rgba(7,9,10,0.04),0_14px_34px_-22px_rgba(17,98,172,0.45)] sm:p-7">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-display text-[22px] font-bold tracking-tight text-ink">Mau menulis tentang apa?</h2>
          <p className="mt-1 text-[14px] text-slate-500">Tulis topik Anda. Cumlaude menyusun kerangka bab, Anda yang mengisi isinya.</p>
        </div>
        <button onClick={onBlank} aria-label="Tutup panel awal" className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
          <X size={18} />
        </button>
      </div>

      <label className="mt-5 block text-[13px] font-semibold text-slate-600" htmlFor="start-topic">Topik atau judul sementara</label>
      <textarea
        id="start-topic"
        data-testid="start-topic"
        rows={2}
        value={topic}
        onChange={(e) => setTopic(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            void generate();
          }
        }}
        placeholder="Contoh: Pengaruh literasi digital terhadap kualitas penulisan ilmiah mahasiswa"
        className="mt-1.5 w-full resize-none rounded-lg border border-secondary bg-paper px-3.5 py-2.5 text-[15px] text-ink outline-none transition placeholder:text-slate-400 focus:border-primary focus:ring-2 focus:ring-primary/15"
      />

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <div className="text-[13px] font-semibold text-slate-600">Jenis naskah</div>
          <div className="mt-1.5 flex flex-wrap gap-1.5" role="radiogroup" aria-label="Jenis naskah">
            {KINDS.map((k) => (
              <button
                key={k}
                role="radio"
                aria-checked={kind === k}
                onClick={() => setKind(k)}
                className={`rounded-full border px-3 py-1 text-[13px] font-medium transition ${kind === k ? "border-primary bg-primary text-white" : "border-secondary text-slate-600 hover:border-primary hover:text-primary"}`}
              >
                {k}
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="text-[13px] font-semibold text-slate-600">Gaya sitasi</div>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {STYLE_OPTIONS.map((s) => (
              <button
                key={s.id}
                type="button"
                data-testid={`start-style-${s.id}`}
                aria-pressed={style === s.id}
                onClick={() => setStyle(s.id)}
                title={s.hint}
                className={`rounded-full border px-3 py-1 text-[13px] font-medium transition ${style === s.id ? "border-primary bg-primary text-white" : "border-secondary text-slate-600 hover:border-primary hover:text-primary"}`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-4">
        <div className="text-[13px] font-semibold text-slate-600">Sistematika</div>
        {isThesis ? (
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5" role="radiogroup" aria-label="Jumlah bab">
            {CHAPTERS.map((c) => (
              <button
                key={c.label}
                role="radio"
                aria-checked={chapters === c.value}
                disabled={!!guide.trim()}
                onClick={() => setChapters(c.value)}
                className={`rounded-full border px-3 py-1 text-[13px] font-medium transition disabled:opacity-40 ${chapters === c.value ? "border-primary bg-primary text-white" : "border-secondary text-slate-600 hover:border-primary hover:text-primary"}`}
              >
                {c.label}
              </button>
            ))}
            <span className="ml-1 text-[12px] text-slate-500">
              {chapters === null ? (kind === "Disertasi" ? "biasanya 6 bab" : "biasanya 5 bab") : "Pendahuluan sampai Penutup"}
            </span>
          </div>
        ) : (
          <p className="mt-1.5 text-[13px] text-slate-500">
            Struktur artikel ilmiah (IMRaD): Abstrak, Pendahuluan, Metode, Hasil, Pembahasan, Kesimpulan. Pakai template jurnal tujuan? Tempel di bawah.
          </p>
        )}
        <button
          type="button"
          data-testid="toggle-guide"
          onClick={() => setGuideOpen((v) => !v)}
          aria-expanded={guideOpen}
          className="mt-2 inline-flex min-h-8 items-center gap-1 py-1 text-[13px] font-semibold text-primary hover:underline"
        >
          <ChevronDown size={14} className={`transition-transform ${guideOpen ? "rotate-180" : ""}`} />
          {isThesis ? "Tempel sistematika dari pedoman kampus Anda" : "Tempel struktur dari template jurnal tujuan"}
        </button>
        {guideOpen && (
          <div className="mt-2">
            <textarea
              data-testid="start-guide"
              rows={5}
              value={guide}
              onChange={(e) => setGuide(e.target.value)}
              placeholder={
                isThesis
                  ? "Contoh:\nBAB I PENDAHULUAN: Latar Belakang, Rumusan Masalah, Tujuan, Manfaat\nBAB II KAJIAN PUSTAKA DAN KERANGKA PEMIKIRAN\nBAB III OBJEK DAN METODE PENELITIAN\nBAB IV HASIL PENELITIAN DAN PEMBAHASAN\nBAB V SIMPULAN DAN SARAN"
                  : "Contoh:\nIntroduction, Literature Review, Methodology, Results and Discussion, Conclusion"
              }
              className="w-full resize-y rounded-lg border border-secondary bg-paper px-3.5 py-2.5 font-mono text-[13px] leading-relaxed text-ink outline-none transition placeholder:text-slate-400 focus:border-primary focus:ring-2 focus:ring-primary/15"
            />
            <p className="mt-1 text-[12px] text-slate-500">Kerangka akan mengikuti urutan, nama, dan penomoran bab di pedoman ini persis.</p>
          </div>
        )}
      </div>

      {items && items.length > 0 && (
        <div data-testid="outline-preview" className="mt-5 max-h-72 overflow-y-auto rounded-lg border border-secondary bg-mist/60 p-4">
          <ol className="space-y-1">
            {items.map((it, i) => (
              <li key={i} className={it.level === 2 ? "pt-1.5 font-display text-[15px] font-bold text-ink first:pt-0" : "pl-4 text-[14px] text-slate-600"}>
                {it.text}
              </li>
            ))}
          </ol>
        </div>
      )}
      {error && <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-[13px] text-red-700">{error}</p>}

      <div className="mt-5 flex flex-wrap items-center gap-2">
        {items && items.length > 0 && !loading ? (
          <>
            <button
              data-testid="use-outline"
              onClick={() => onUse(topic.trim(), items, style)}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-[14px] font-semibold text-white transition hover:bg-primary-dark"
            >
              <FileText size={16} /> Pakai kerangka ini
            </button>
            <button onClick={() => void generate()} className="inline-flex items-center gap-1.5 rounded-lg border border-secondary px-3.5 py-2.5 text-[14px] font-semibold text-slate-700 transition hover:border-primary hover:text-primary">
              <RotateCcw size={14} /> Buat ulang
            </button>
          </>
        ) : (
          <button
            data-testid="make-outline"
            onClick={() => void generate()}
            disabled={!topic.trim() || loading}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-[14px] font-semibold text-white transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:bg-highlight"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
            {loading ? "Menyusun kerangka…" : "Buat kerangka dengan AI"}
          </button>
        )}
        <button data-testid="start-blank" onClick={onBlank} className="px-2 py-2.5 text-[14px] font-medium text-slate-500 underline-offset-4 hover:text-primary hover:underline">
          Mulai dari halaman kosong
        </button>
      </div>
    </section>
  );
}
