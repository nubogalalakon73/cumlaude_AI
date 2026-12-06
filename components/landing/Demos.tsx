"use client";

import { useState } from "react";
import { Plus, RotateCcw, Search, Sparkles, Wand2, Check } from "lucide-react";

const card = "lift rounded-md border border-secondary";

/* ---------- Bab I: ghost-text ---------- */
export function GhostDemo() {
  const [accepted, setAccepted] = useState(false);
  const [run, setRun] = useState(0);

  return (
    <div data-testid="demo-ghost" className={`${card} bg-paper p-6`}>
      <p key={run} className="font-serif text-[16px] leading-[1.85] text-ink">
        Metode campuran dipilih karena memungkinkan peneliti menangkap pola umum sekaligus
        <span data-testid="ghost-suggestion" className={`ghost-merge ${accepted ? "text-ink" : "text-ghost"}`}>
          {" "}pengalaman subjektif responden yang tidak terukur lewat angka semata.
        </span>
        {accepted && <span className="ml-0.5 inline-block h-[1.1em] w-px translate-y-[3px] animate-pulse bg-ink" aria-hidden="true" />}
      </p>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-secondary pt-4">
        <span className="text-[13px] text-slate-500" aria-live="polite">
          {accepted ? "Saran diterima. Kalimat kini milik Anda." : "Saran muncul samar. Coba terima."}
        </span>
        {accepted ? (
          <button
            type="button"
            onClick={() => {
              setAccepted(false);
              setRun((r) => r + 1);
            }}
            className="inline-flex items-center gap-1.5 rounded-md border border-secondary px-3 py-1.5 text-[13px] font-semibold text-ink transition-colors hover:border-primary hover:text-primary"
          >
            <RotateCcw size={13} /> Ulangi
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setAccepted(true)}
            className="inline-flex items-center gap-2 rounded-md bg-primary px-3 py-1.5 text-[13px] font-semibold text-white transition-colors hover:bg-primary-dark"
          >
            <kbd className="rounded border border-white/40 px-1.5 font-sans text-[11px]">Tab</kbd> Terima saran
          </button>
        )}
      </div>
    </div>
  );
}

/* ---------- Bab II: sitasi ---------- */
const WORKS = [
  { id: "p", title: "Motivasi belajar mahasiswa dalam pembelajaran daring", meta: "Pratama dkk., 2022. Jurnal Psikologi Pendidikan", cite: "(Pratama dkk., 2022)", bib: "Pratama, A., Lestari, D., & Nugroho, R. (2022). Motivasi belajar mahasiswa dalam pembelajaran daring. Jurnal Psikologi Pendidikan, 9(2), 45–58." },
  { id: "s", title: "Online learning engagement in higher education", meta: "Santoso & Hall, 2023. Computers & Education", cite: "(Santoso & Hall, 2023)", bib: "Santoso, B., & Hall, J. (2023). Online learning engagement in higher education. Computers & Education, 195, 104721." },
];

export function CiteDemo() {
  const [cited, setCited] = useState<string[]>([]);
  const used = WORKS.filter((w) => cited.includes(w.id));
  const bib = [...used].sort((a, b) => a.bib.localeCompare(b.bib));

  return (
    <div data-testid="demo-cite" className="space-y-3">
      <div className={`${card} bg-mist p-5`}>
        <div className="flex items-center gap-2 rounded-md border border-secondary bg-paper px-3 py-2.5 text-sm text-slate-500">
          <Search size={15} /> pembelajaran daring motivasi mahasiswa
        </div>
        {WORKS.map((w) => {
          const done = cited.includes(w.id);
          return (
            <div key={w.id} className="mt-3 rounded-md border border-secondary bg-paper p-4">
              <div className="text-[14px] font-semibold leading-snug text-ink">{w.title}</div>
              <div className="mt-1 text-xs text-slate-500">{w.meta}</div>
              <div className="mt-3 flex items-center justify-between gap-2">
                <code className="rounded bg-mist px-1.5 py-0.5 text-[11px] text-slate-600">{w.cite}</code>
                <button
                  type="button"
                  disabled={done}
                  onClick={() => setCited((c) => [...c, w.id])}
                  className="inline-flex items-center gap-1 rounded-md bg-primary px-2.5 py-1 text-xs font-semibold text-white transition-colors hover:bg-primary-dark disabled:bg-accent-soft disabled:text-primary"
                >
                  {done ? <><Check size={12} /> Tersisip</> : <><Plus size={12} /> Sisipkan</>}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className={`${card} bg-paper p-5`}>
        <div className="text-[13px] font-semibold text-slate-500">Pratinjau naskah <span className="font-normal">(contoh)</span></div>
        <p data-testid="cite-preview" className="mt-2 font-serif text-[15px] leading-relaxed text-ink">
          Motivasi intrinsik terbukti menjadi penentu keterlibatan mahasiswa dalam kelas daring
          {used.length === 0 ? (
            <span className="ml-1 inline-block h-[1.05em] w-px translate-y-[3px] animate-pulse bg-primary" aria-hidden="true" />
          ) : (
            used.map((w) => (
              <span key={w.id} className="cite-new ml-1 rounded px-0.5">{w.cite}</span>
            ))
          )}
          .
        </p>
        <div className="mt-4 border-t border-secondary pt-3">
          <div className="font-display text-[15px] font-semibold text-ink">Daftar Pustaka</div>
          {bib.length === 0 ? (
            <p className="mt-1.5 text-[13px] text-slate-500">Belum ada rujukan. Klik Sisipkan di salah satu kartu.</p>
          ) : (
            <ul data-testid="cite-bib" className="mt-1.5 space-y-1.5">
              {bib.map((w) => (
                <li key={w.id} className="fade-swap pl-6 -indent-6 font-serif text-[13px] leading-relaxed text-slate-700">{w.bib}</li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------- Bab III: parafrase & perluas ---------- */
const ORIGINAL = "Media sosial berpengaruh pada cara mahasiswa belajar.";
const RESULTS = {
  parafrase: {
    label: "Parafrase",
    icon: Wand2,
    text: "Cara mahasiswa belajar turut dipengaruhi oleh kehadiran media sosial.",
  },
  perluas: {
    label: "Perluas Argumen",
    icon: Sparkles,
    text: "Media sosial tidak hanya menjadi sarana hiburan, tetapi juga membentuk ulang kebiasaan belajar mahasiswa: cara mereka mencari informasi, berdiskusi, hingga menilai kredibilitas sumber.",
  },
} as const;
type Mode = keyof typeof RESULTS;

export function RewriteDemo() {
  const [mode, setMode] = useState<Mode | null>(null);

  return (
    <div data-testid="demo-rewrite" className="space-y-3">
      <div className={`${card} bg-paper p-5`}>
        <div className="text-[13px] font-semibold text-slate-500">Teks yang diblok</div>
        <p className="mt-2 font-serif text-[15px] leading-relaxed text-slate-600">
          <mark className="rounded bg-[rgba(17,98,172,0.14)] px-0.5 text-ink">{ORIGINAL}</mark>
        </p>
        <div role="group" aria-label="Pilih aksi" className="mt-4 inline-flex items-center gap-0.5 rounded-lg bg-ink p-1 text-[12px] text-slate-200">
          {(Object.keys(RESULTS) as Mode[]).map((k) => {
            const { label, icon: Icon } = RESULTS[k];
            const on = mode === k;
            return (
              <button
                key={k}
                type="button"
                aria-pressed={on}
                onClick={() => setMode(k)}
                className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 font-semibold transition-colors ${on ? "bg-paper text-ink" : "hover:bg-white/15 hover:text-white"}`}
              >
                <Icon size={12} /> {label}
              </button>
            );
          })}
        </div>
      </div>
      <div className={`${card} p-5 transition-colors ${mode ? "border-primary/40 bg-accent-soft" : "bg-mist"}`}>
        <div className="flex items-center justify-between">
          <div className={`text-[13px] font-semibold ${mode ? "text-primary" : "text-slate-500"}`}>
            {mode ? `Hasil ${RESULTS[mode].label.toLowerCase()}` : "Hasil"}
          </div>
          {mode && (
            <button type="button" onClick={() => setMode(null)} className="inline-flex items-center gap-1 text-[12px] font-semibold text-slate-500 hover:text-primary">
              <RotateCcw size={12} /> Ulangi
            </button>
          )}
        </div>
        <p key={mode ?? "none"} data-testid="rewrite-output" className="fade-swap mt-2 font-serif text-[15px] leading-relaxed text-ink">
          {mode ? RESULTS[mode].text : <span className="text-slate-500">Pilih Parafrase atau Perluas Argumen di atas.</span>}
        </p>
      </div>
    </div>
  );
}
