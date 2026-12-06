import type { ReactNode } from "react";

/** Tata letak dokumen legal: daftar isi di kiri, isi bernomor di kanan. */
export function LegalDoc({ updated, sections }: { updated: string; sections: { id: string; title: string; body: ReactNode }[] }) {
  return (
    <section className="py-16">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 sm:px-8 lg:grid-cols-[240px_1fr]">
        <nav aria-label="Daftar isi" className="lg:sticky lg:top-32 lg:self-start">
          <p className="text-[13px] text-slate-500">Terakhir diperbarui {updated}</p>
          <ol className="mt-4 space-y-2 text-[14.5px]">
            {sections.map((s, i) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="text-slate-600 hover:text-primary">
                  {i + 1}. {s.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div className="legal max-w-[46em] rounded-xl bg-paper p-6 ring-1 ring-secondary sm:p-10">
          {sections.map((s, i) => (
            <article key={s.id} id={s.id} className="scroll-mt-32 border-b border-secondary/60 py-7 first:pt-0 last:border-0 last:pb-0">
              <h2 className="font-display text-[21px] font-bold text-ink">
                {i + 1}. {s.title}
              </h2>
              <div className="mt-3 space-y-3 text-[15.5px] leading-relaxed text-slate-700 [&_li]:ml-5 [&_li]:list-disc [&_li]:pl-1 [&_ul]:space-y-1.5">{s.body}</div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
