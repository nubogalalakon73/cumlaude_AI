import { Crest } from "./Logo";

/** Sampul skripsi bergaya baku, lengkap dengan cap predikat. Inilah elemen paling khas di dunia penulisan akademik. */
export function CoverSheet() {
  return (
    <div className="relative mx-auto w-full max-w-[420px]" data-testid="cover-sheet">
      {/* lembar di belakang, memberi kesan tumpukan naskah */}
      <div className="absolute inset-0 translate-x-3 translate-y-3 rotate-[1.5deg] rounded-[3px] border border-secondary bg-mist" />
      <div className="relative aspect-[210/297] rounded-[3px] border border-secondary bg-paper px-[11%] py-[12%] text-center shadow-[0_24px_60px_-28px_rgba(17,98,172,0.45)]">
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

        {/* cap predikat */}
        <div className="stamp absolute -right-[9%] bottom-[16%] grid h-[118px] w-[118px] place-items-center rounded-full border-[3px] border-primary text-primary">
          <div className="grid h-[98px] w-[98px] place-items-center rounded-full border border-primary/60 text-center">
            <div>
              <div className="font-sans text-[9.5px] font-semibold tracking-[0.12em]">PREDIKAT</div>
              <div className="font-display text-[19px] font-bold italic leading-none">Cum Laude</div>
              <div className="mt-0.5 font-sans text-[9.5px] font-semibold tracking-[0.12em]">IPK 3,91</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
