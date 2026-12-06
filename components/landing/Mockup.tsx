import { BookMarked, FileText, GraduationCap, MessagesSquare, Plus, Quote, Sparkles, Wand2 } from "lucide-react";

/** Tiruan ringan ruang kerja Cumlaude untuk hero. Animasi ketik + ghost-text pakai CSS murni. */
export function Mockup() {
  return (
    <div data-testid="hero-mockup" className="relative">
      <div className="absolute -inset-6 -z-10 rounded-[2rem] bg-gradient-to-br from-primary/15 via-highlight/10 to-transparent blur-2xl" />
      <div className="overflow-hidden rounded-2xl border border-secondary bg-paper shadow-2xl shadow-primary/10">
        {/* bilah jendela */}
        <div className="flex items-center gap-1.5 border-b border-secondary/70 bg-mist px-4 py-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-secondary" />
          <span className="h-2.5 w-2.5 rounded-full bg-secondary" />
          <span className="h-2.5 w-2.5 rounded-full bg-secondary" />
          <span className="ml-3 rounded-md bg-paper px-2.5 py-0.5 text-[11px] text-slate-500 ring-1 ring-secondary/70">cumlaude.ai/workspace</span>
        </div>
        <div className="grid grid-cols-[150px_1fr_190px] max-lg:grid-cols-[1fr_190px] max-sm:grid-cols-1">
          {/* sidebar */}
          <aside className="border-r border-secondary/60 bg-mist p-3 max-lg:hidden">
            <div className="flex items-center gap-1.5 text-[12px] font-semibold text-primary">
              <GraduationCap size={14} /> Cumlaude AI
            </div>
            <div className="mt-3 flex items-center justify-center gap-1 rounded-md bg-primary py-1.5 text-[10.5px] font-medium text-white">
              <Plus size={11} /> Dokumen Baru
            </div>
            {["Bab 2 Tinjauan Pustaka", "Proposal Skripsi", "Esai Beasiswa"].map((t, i) => (
              <div key={t} className={`mt-2 flex items-center gap-1.5 rounded-md px-2 py-1.5 text-[10.5px] ${i === 0 ? "bg-paper text-ink ring-1 ring-secondary/70" : "text-slate-500"}`}>
                <FileText size={11} className={i === 0 ? "text-primary" : ""} /> <span className="truncate">{t}</span>
              </div>
            ))}
          </aside>
          {/* kanvas */}
          <div className="relative px-6 py-5 sm:px-8">
            <div className="font-display text-[19px] font-semibold leading-tight text-ink sm:text-[22px]">Literasi Digital di Era AI</div>
            <div className="mt-3 font-serif text-[12.5px] leading-[1.8] text-ink sm:text-[13.5px]">
              Kecerdasan buatan generatif telah mengubah cara mahasiswa membaca dan menulis karya ilmiah. Kemampuan menilai sumber secara kritis kini menjadi inti literasi digital{" "}
              <span className="rounded-sm bg-primary/12 px-0.5 text-primary-dark">(Wijaya, 2024)</span>. Namun, adopsinya di kampus{" "}
              <span className="mock-typed">terus meningkat</span>
              <span className="mock-ghost">
                {" "}sehingga perguruan tinggi perlu pedoman yang jelas agar teknologi ini memperkuat proses berpikir.
                <kbd className="ml-1 rounded border border-secondary bg-mist px-1 font-sans text-[9px] text-ghost">Tab</kbd>
              </span>
            </div>
            {/* toolbar melayang */}
            <div className="mock-toolbar absolute left-8 top-[52%] flex items-center gap-0.5 rounded-lg bg-ink p-1 text-[10px] text-slate-200 shadow-xl max-sm:hidden">
              <span className="flex items-center gap-1 rounded px-1.5 py-1"><Wand2 size={10} /> Parafrase</span>
              <span className="flex items-center gap-1 rounded bg-white/10 px-1.5 py-1 text-white"><Sparkles size={10} /> Perluas</span>
              <span className="flex items-center gap-1 rounded px-1.5 py-1"><Quote size={10} /> Sitasi</span>
            </div>
            <div className="mt-5 border-t border-secondary/60 pt-3">
              <div className="font-display text-[12px] font-semibold text-ink">Daftar Pustaka</div>
              <div className="mt-1 font-serif text-[10.5px] leading-relaxed text-slate-600">
                Wijaya, B. (2024). Literasi digital mahasiswa di era kecerdasan buatan. <em>Jurnal Pendidikan Indonesia</em>.
              </div>
            </div>
          </div>
          {/* panel kanan */}
          <aside className="border-l border-secondary/60 bg-mist p-3 max-sm:hidden">
            <div className="flex gap-1 rounded-md text-[10px] font-medium">
              <span className="flex flex-1 items-center justify-center gap-1 rounded bg-paper py-1 text-ink ring-1 ring-secondary/70"><BookMarked size={10} /> Sitasi</span>
              <span className="flex flex-1 items-center justify-center gap-1 py-1 text-slate-500"><MessagesSquare size={10} /> Diskusi</span>
            </div>
            {[
              ["Literasi digital mahasiswa di era kecerdasan buatan", "Wijaya · 2024"],
              ["Academic writing support with generative models", "Lestari dkk. · 2021"],
            ].map(([t, a], i) => (
              <div key={t} className="mt-2.5 rounded-lg border border-secondary/70 bg-paper p-2">
                <div className="text-[10px] font-semibold leading-snug text-ink">{t}</div>
                <div className="mt-0.5 text-[9.5px] text-slate-500">{a}</div>
                <div className={`mt-1.5 inline-block rounded px-1.5 py-0.5 text-[9px] font-medium text-white ${i === 0 ? "bg-primary" : "bg-highlight"}`}>
                  Sisipkan Sitasi
                </div>
              </div>
            ))}
          </aside>
        </div>
      </div>
    </div>
  );
}
