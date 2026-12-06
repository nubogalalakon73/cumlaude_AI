import type { Metadata } from "next";
import Link from "next/link";
import { Check, Minus, Plus } from "lucide-react";
import { btnPrimary, btnQuiet, PageShell } from "@/components/landing/PageShell";

export const metadata: Metadata = {
  title: "Harga Cumlaude AI — Mulai Gratis",
  description: "Paket Gratis untuk mulai menulis hari ini, Pro untuk skripsi dan riset tanpa batas harian.",
};

const FREE = ["Editor akademik tanpa batas dokumen", "Pustaka PDF, tanya pustaka, telusuri klaim", "Review klaim seluruh naskah", "APA, Harvard, Chicago, IEEE", "Unduh Word dan PDF", "Kuota harian fitur AI"];
const PRO = ["Semua fitur Gratis", "Fitur AI tanpa batas harian", "Model AI paling cerdas untuk diskusi riset", "Simpan di cloud, buka dari perangkat mana pun", "Duluan mencoba fitur baru"];

const ROWS: [string, boolean | string, boolean | string][] = [
  ["Kerangka bab dari AI, sesuai pedoman kampus", true, true],
  ["Ghost-text dan parafrase", "Kuota harian", "Tanpa batas harian"],
  ["Diskusi AI dengan halaman sumber", "Kuota harian", "Tanpa batas harian"],
  ["Pustaka PDF dan pencarian OpenAlex", true, true],
  ["Telusuri klaim dan review klaim", true, true],
  ["Empat gaya sitasi, daftar pustaka otomatis", true, true],
  ["Unduh Word (.docx) dan PDF", true, true],
  ["Simpan di cloud dan sinkron antar perangkat", false, "Segera"],
];

const FAQ = [
  ["Apakah paket Gratis dibatasi waktu?", "Tidak. Paket Gratis bisa dipakai selama yang Anda mau. Yang dibatasi hanya jumlah pemakaian fitur AI per hari."],
  ["Kapan Pro tersedia?", "Pro sedang disiapkan bersama fitur akun dan simpan di cloud. Harga di halaman ini masih bisa berubah sebelum peluncuran."],
  ["Apakah butuh kartu kredit untuk mencoba?", "Tidak. Buka ruang kerja dan langsung menulis, tanpa daftar dan tanpa kartu kredit."],
  ["Apakah ada harga khusus untuk kampus?", "Kami berencana membuka paket untuk program studi dan kampus. Pantau halaman ini untuk kabar terbarunya."],
];

function Cell({ v }: { v: boolean | string }) {
  if (v === true) return <Check size={18} className="mx-auto text-primary" aria-label="Termasuk" />;
  if (v === false) return <Minus size={18} className="mx-auto text-slate-300" aria-label="Tidak termasuk" />;
  return <span className="text-[14px] text-slate-600">{v}</span>;
}

export default function HargaPage() {
  return (
    <PageShell testid="page-harga" eyebrow="Harga" title="Mulai gratis, naik kelas saat siap." lead="Semua alat inti sudah ada di paket Gratis. Pro menambah pemakaian AI tanpa batas harian dan penyimpanan di cloud." cta={false}>
      <section className="py-16">
        <div className="mx-auto grid max-w-4xl items-stretch gap-6 px-5 sm:px-8 md:grid-cols-2">
          <div className="card-elev rounded-xl p-8">
            <h2 className="font-display text-[24px] font-bold text-ink">Gratis</h2>
            <p className="mt-1 text-[15px] text-slate-600">Untuk mencoba dan tugas harian</p>
            <div className="mt-6 font-display text-[48px] font-bold leading-none text-ink">Rp0</div>
            <ul className="mt-8 space-y-3 text-[15.5px] text-ink">
              {FREE.map((x) => (
                <li key={x} className="flex gap-2.5">
                  <Check size={18} className="mt-0.5 shrink-0 text-primary" /> {x}
                </li>
              ))}
            </ul>
            <Link href="/workspace" data-testid="cta" className={`${btnQuiet} mt-8 w-full`}>
              Mulai Menulis Gratis
            </Link>
          </div>
          <div data-testid="pro-card" className="elevated relative rounded-xl border-2 border-primary bg-paper p-8">
            <div className="absolute inset-x-0 top-0 h-1 rounded-t-xl bg-primary" aria-hidden="true" />
            <div className="flex items-baseline justify-between">
              <h2 className="font-display text-[24px] font-bold text-ink">Pro</h2>
              <span className="text-[14px] font-semibold text-primary">Segera hadir</span>
            </div>
            <p className="mt-1 text-[15px] text-slate-600">Untuk skripsi, tesis, dan riset serius</p>
            <div className="mt-6 font-display text-[48px] font-bold leading-none text-ink">
              Rp49rb<span className="ml-1 font-sans text-[16px] font-normal text-slate-600">per bulan</span>
            </div>
            <ul className="mt-8 space-y-3 text-[15.5px] text-ink">
              {PRO.map((x) => (
                <li key={x} className="flex gap-2.5">
                  <Check size={18} className="mt-0.5 shrink-0 text-primary" /> {x}
                </li>
              ))}
            </ul>
            <Link href="/workspace" data-testid="cta" className={`${btnPrimary} mt-8 w-full`}>
              Coba versi Gratis dulu
            </Link>
          </div>
        </div>
      </section>

      <section className="pb-20">
        <div className="mx-auto max-w-4xl px-5 sm:px-8">
          <h2 className="font-display text-[26px] font-bold text-ink">Bandingkan paket</h2>
          <div className="mt-6 overflow-x-auto rounded-xl border border-secondary bg-paper">
            <table data-testid="compare-table" className="w-full min-w-[520px] text-left text-[15px]">
              <thead>
                <tr className="border-b border-secondary text-[14px] text-slate-500">
                  <th className="px-5 py-3 font-medium">Fitur</th>
                  <th className="w-36 px-5 py-3 text-center font-medium">Gratis</th>
                  <th className="w-40 px-5 py-3 text-center font-semibold text-primary">Pro</th>
                </tr>
              </thead>
              <tbody>
                {ROWS.map(([k, a, b]) => (
                  <tr key={k} className="border-b border-secondary/60 last:border-0">
                    <td className="px-5 py-3.5 text-ink">{k}</td>
                    <td className="px-5 py-3.5 text-center">
                      <Cell v={a} />
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <Cell v={b} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2 className="mt-16 font-display text-[26px] font-bold text-ink">Pertanyaan soal harga</h2>
          <div className="mt-6 space-y-3">
            {FAQ.map(([q, a]) => (
              <details key={q} className="faq-item rounded-md border border-secondary bg-paper px-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-left text-[16.5px] font-semibold text-ink hover:text-primary">
                  {q}
                  <Plus size={20} className="faq-icon shrink-0 text-primary transition-transform" />
                </summary>
                <p className="pb-5 text-[15.5px] leading-relaxed text-slate-600">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </PageShell>
  );
}
