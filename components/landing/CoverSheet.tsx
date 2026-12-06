import { Crest } from "./Logo";

/** Sampul skripsi bergaya baku, lengkap dengan cap predikat. Inilah elemen paling khas di dunia penulisan akademik. */
export function CoverSheet() {
  return (
    <div className="relative mx-auto w-full max-w-[420px] text-ink" data-testid="cover-sheet">
      {/* tumpukan naskah: tiga lembar di belakang, tiap lembar bergeser dan berbayang sendiri */}
      <div className="absolute inset-0 translate-x-[18px] translate-y-[20px] rotate-[3deg] rounded-[3px] border border-secondary/80 bg-[#eef2f6] shadow-[0_2px_6px_rgba(7,9,10,0.06)]" aria-hidden="true" />
      <div className="absolute inset-0 translate-x-[11px] translate-y-[12px] rotate-[1.6deg] rounded-[3px] border border-secondary/80 bg-mist shadow-[0_2px_6px_rgba(7,9,10,0.06)]" aria-hidden="true" />
      <div className="absolute inset-0 -translate-x-[6px] translate-y-[6px] -rotate-[1deg] rounded-[3px] border border-secondary/70 bg-[#f8fafb]" aria-hidden="true" />
      <div className="relative aspect-[210/297] rounded-[3px] border border-secondary bg-paper px-[11%] py-[12%] text-center shadow-[0_1px_1px_rgba(7,9,10,0.04),0_8px_16px_-6px_rgba(7,9,10,0.08),0_30px_60px_-24px_rgba(17,98,172,0.42)]">
        {/* tepi jilid */}
        <div className="absolute inset-y-0 left-0 w-[6px] rounded-l-[3px] bg-gradient-to-r from-primary/15 to-transparent" aria-hidden="true" />
        <div className="font-display text-[15px] font-bold tracking-[0.2em] text-ink">SKRIPSI</div>
        <div className="mx-auto mt-[9%] font-display text-[19px] font-bold leading-snug text-ink">
          Pengaruh Literasi Digital terhadap Kualitas Penulisan Ilmiah Mahasiswa
        </div>
        <p className="mx-auto mt-[7%] max-w-[85%] font-display text-[12.5px] italic leading-relaxed text-slate-600">
          Diajukan untuk memenuhi sebagian syarat memperoleh gelar Sarjana
        </p>
        <Crest className="mx-auto mt-[9%] h-[22%] w-auto" />
        <div className="mt-[9%] font-display text-[12.5px] text-slate-600">Disusun oleh</div>
        <div className="font-display text-[15px] font-bold text-ink">Nama Anda</div>
        <div className="mt-[8%] font-display text-[12.5px] leading-relaxed text-slate-600">
          Ditulis bersama Cumlaude AI
          <br />
          2026
        </div>

        {/* lencana predikat, emas halus */}
        <div
          data-testid="gold-seal"
          className="stamp absolute -right-[9%] bottom-[15%] grid h-[124px] w-[124px] place-items-center rounded-full text-gold-ink shadow-[0_10px_24px_-10px_rgba(107,79,18,0.55),inset_0_1px_0_rgba(255,255,255,0.7)]"
          style={{ background: "radial-gradient(circle at 32% 28%, #fbf5e6 0%, #f1e2bd 45%, #d9bc78 100%)" }}
        >
          <div className="grid h-[104px] w-[104px] place-items-center rounded-full border border-gold/70 text-center">
            <div className="grid h-[94px] w-[94px] place-items-center rounded-full border border-dashed border-gold/60">
              <div>
                <div className="font-sans text-[9px] font-bold tracking-[0.14em]">PREDIKAT</div>
                <div className="font-display text-[20px] font-semibold italic leading-none">Cum Laude</div>
                <div className="mt-0.5 font-sans text-[9px] font-bold tracking-[0.14em]">IPK 3,91</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
