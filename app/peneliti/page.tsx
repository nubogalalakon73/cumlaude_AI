import type { Metadata } from "next";
import Image from "next/image";
import { ClosingCta, PageShell } from "@/components/landing/PageShell";

export const metadata: Metadata = {
  title: "Cumlaude AI untuk Peneliti dan Dosen — Menulis dari Bukti",
  description:
    "Impor PDF, tanya pustaka Anda, menulis dengan AI yang berpijak pada rujukan, telusuri setiap klaim ke kalimat sumbernya, dan review sebelum submit.",
};

const FLOW = [
  ["Impor sumber", "PDF dibaca di browser: teks per halaman, judul, penulis, tahun. Atau cari dari 250 juta+ karya di OpenAlex."],
  ["Tanya pustaka", "Diskusi AI menjawab dari PDF Anda dan menyebut halamannya. Rujukan di jawaban bisa diklik."],
  ["Menulis dari bukti", "Ghost-text membaca potongan PDF yang relevan, jadi lanjutan kalimat berpijak pada sumber, bukan tebakan."],
  ["Telusuri klaim", "Klik sitasi, halaman PDF terbuka dengan kalimat pendukung disorot. Tambahkan nomor halaman sekali klik."],
  ["Review sebelum submit", "Semua kalimat diperiksa: didukung, tidak ditemukan di sumber, atau belum bersitasi."],
] as const;

const FACTS = [
  ["IMRaD", "Kerangka artikel jurnal: Pendahuluan, Metode, Hasil, Pembahasan"],
  ["4 gaya sitasi", "APA 7, Harvard, Chicago author-date, IEEE bernomor"],
  ["Word & PDF", "Unduh naskah lengkap dengan daftar pustaka"],
  ["Di perangkat", "Naskah dan PDF tersimpan di browser Anda"],
] as const;

export default function PenelitiPage() {
  return (
    <PageShell
      testid="page-peneliti"
      eyebrow="Untuk peneliti dan dosen"
      title="Setiap klaim punya alamat: halaman dan kalimat di sumbernya."
      lead="Alur kerja dari pustaka ke naskah. Impor PDF, tanyakan isinya, tulis dengan AI yang membaca rujukan Anda, lalu buktikan setiap kalimat sebelum dikirim ke jurnal."
    >
      <section className="py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <h2 className="font-display text-[30px] font-bold text-ink sm:text-[36px]">Dari pustaka ke naskah, tanpa pindah aplikasi</h2>
          <ol className="mt-10 grid gap-4 lg:grid-cols-5">
            {FLOW.map(([k, v], i) => (
              <li key={k} className="card-elev rounded-xl p-5">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-accent-soft font-display text-[14px] font-bold text-primary">{i + 1}</span>
                <h3 className="mt-3 font-display text-[17px] font-bold text-ink">{k}</h3>
                <p className="mt-1.5 text-[14.5px] leading-relaxed text-slate-600">{v}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="relative overflow-hidden bg-ink py-20 text-paper">
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-[480px] w-[820px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/25 blur-[120px]" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <h2 className="font-display text-[30px] font-bold sm:text-[36px]">Klik sitasi, lihat buktinya</h2>
            <p className="mt-4 text-[16.5px] leading-relaxed text-paper/75">
              Cumlaude mencocokkan kalimat Anda dengan kalimat di PDF, membuka halamannya, dan menyorot bagian yang mendukung. Kalau tidak ketemu, Anda diberi tahu sebelum reviewer yang menemukannya.
            </p>
            <ul className="mt-6 space-y-2 text-[15px] text-paper/85">
              <li>Tingkat cocok: kuat, sedang, lemah</li>
              <li>Halaman otomatis masuk ke sitasi, misalnya (Wijaya, 2024, hlm. 12)</li>
              <li>Rujukan di jawaban Diskusi AI ikut bisa ditelusuri</li>
            </ul>
          </div>
          <Image src="/layar/telusuri-klaim.webp" alt="Panel baca PDF dengan kalimat pendukung klaim disorot kuning" width={958} height={1500} className="mx-auto max-h-[600px] w-auto rounded-xl object-cover object-top ring-1 ring-white/10" />
        </div>
      </section>

      <section className="py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {FACTS.map(([k, v]) => (
              <div key={k} className="card-elev rounded-xl p-6">
                <dt className="font-display text-[24px] font-bold text-primary">{k}</dt>
                <dd className="mt-2 text-[14.5px] leading-relaxed text-slate-600">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-10 max-w-3xl text-[15px] leading-relaxed text-slate-600">
            Untuk dosen pembimbing: minta mahasiswa membuka tab Review sebelum bimbingan. Kalimat tanpa sitasi dan klaim yang tidak ada di sumbernya sudah tertandai, jadi waktu bimbingan bisa dipakai untuk membahas argumen.
          </p>
        </div>
      </section>

      <ClosingCta title="Uji dengan PDF Anda sendiri." body="Seret satu jurnal ke Pustaka, lalu tanyakan isinya. Gratis, tanpa daftar." />
    </PageShell>
  );
}
