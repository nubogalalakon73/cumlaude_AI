import type { Metadata } from "next";
import Image from "next/image";
import { Check } from "lucide-react";
import { ClosingCta, PageShell } from "@/components/landing/PageShell";

export const metadata: Metadata = {
  title: "Cumlaude AI untuk Mahasiswa — Skripsi dari Kerangka sampai Ekspor Word",
  description:
    "Susun kerangka sesuai pedoman kampus, kumpulkan PDF rujukan, tulis bersama AI, cek setiap klaim ke sumbernya, lalu unduh Word berformat skripsi.",
};

const STEPS = [
  {
    title: "Kerangka sesuai pedoman kampus",
    body: "Isi topik, pilih Skripsi, Tesis, atau Disertasi, lalu tentukan 4, 5, atau 6 bab. Punya pedoman kampus sendiri? Tempel saja, kerangka mengikuti nama dan urutan babnya persis.",
  },
  {
    title: "Kumpulkan PDF rujukan",
    body: "Seret jurnal PDF ke Pustaka. Judul, penulis, dan tahun terbaca otomatis. Semua diproses di browser Anda, tidak diunggah ke server.",
  },
  {
    title: "Tulis bersama AI yang membaca rujukan Anda",
    body: "Ghost-text melanjutkan kalimat berdasarkan PDF yang relevan. Tanya Diskusi AI, jawabannya lengkap dengan halaman sumber.",
  },
  {
    title: "Cek setiap klaim sebelum bimbingan",
    body: "Tab Review memeriksa semua kalimat: mana yang didukung PDF, mana yang tidak ditemukan, mana yang belum bersitasi. Klik sitasi untuk melihat kalimat aslinya disorot.",
  },
  {
    title: "Unduh Word berformat skripsi",
    body: "Times New Roman 12, spasi 1,5, margin 4-4-3-3, BAB di halaman baru, daftar pustaka menggantung. Pilih APA, Harvard, Chicago, atau IEEE sesuai permintaan kampus.",
  },
];

const PAINS = [
  ["Bingung mulai dari mana", "Kerangka Bab I sampai Penutup tersusun dari topik Anda dalam hitungan detik."],
  ["Bolak-balik buka jurnal", "PDF ada di panel kanan. Tanya isinya tanpa meninggalkan naskah."],
  ["Takut salah kutip", "Setiap sitasi bisa ditelusuri ke kalimat aslinya di PDF."],
  ["Format daftar pustaka berantakan", "Tersusun otomatis, ganti gaya sitasi sekali klik."],
];

export default function MahasiswaPage() {
  return (
    <PageShell
      testid="page-mahasiswa"
      eyebrow="Untuk mahasiswa"
      title={"Skripsi yang Anda tulis sendiri, dengan rujukan yang bisa dipertanggung\u00adjawabkan."}
      lead="Cumlaude menemani dari kerangka sampai berkas Word siap diserahkan. AI membantu menulis dan memeriksa, keputusan tetap di tangan Anda."
    >
      <section className="py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          <h2 className="font-display text-[30px] font-bold text-ink sm:text-[36px]">Lima langkah, satu ruang kerja</h2>
          <ol className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.title} className="card-elev rounded-xl p-6">
                <span className="font-brand text-[15px] italic text-primary">Langkah {i + 1}</span>
                <h3 className="mt-1 font-display text-[19px] font-bold leading-snug text-ink">{s.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-slate-600">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-y border-secondary bg-paper py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-[30px] font-bold text-ink sm:text-[36px]">Sistematika kampus Anda, bukan template umum</h2>
            <p className="mt-4 text-[16px] leading-relaxed text-slate-600">
              Ada kampus yang berhenti di Bab IV, ada yang sampai Bab V, disertasi bisa sampai Bab VI. Cumlaude tidak memaksa satu bentuk. Pilih jumlah bab, atau tempel sistematika dari buku pedoman, dan kerangka mengikuti persis.
            </p>
            <ul className="mt-6 space-y-2.5 text-[15.5px] text-ink">
              {["Skripsi, Tesis, Disertasi, Artikel jurnal, Makalah, Esai", "4, 5, 6 bab, atau otomatis", "IMRaD untuk artikel jurnal", "Tempel pedoman kampus, diikuti apa adanya"].map((x) => (
                <li key={x} className="flex gap-2.5">
                  <Check size={18} className="mt-0.5 shrink-0 text-primary" /> {x}
                </li>
              ))}
            </ul>
          </div>
          <Image src="/layar/wizard.webp" alt="Panel awal Cumlaude: topik, jenis naskah, gaya sitasi, dan jumlah bab" width={600} height={529} className="lift mx-auto w-full max-w-[520px] rounded-xl shadow-[0_24px_60px_-28px_rgba(7,9,10,0.45)]" />
        </div>
      </section>

      <section className="py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-[1fr_1.1fr]">
          <Image src="/layar/review-klaim.webp" alt="Tab Review klaim: daftar kalimat didukung, bermasalah, dan perlu sitasi" width={680} height={1560} className="mx-auto max-h-[620px] w-auto rounded-xl object-cover object-top shadow-[0_24px_60px_-28px_rgba(7,9,10,0.45)]" />
          <div>
            <h2 className="font-display text-[30px] font-bold text-ink sm:text-[36px]">Masalah yang biasanya baru ketahuan saat bimbingan</h2>
            <dl className="mt-8 grid gap-4 sm:grid-cols-2">
              {PAINS.map(([k, v]) => (
                <div key={k} className="rounded-xl border border-secondary bg-paper p-5">
                  <dt className="text-[15.5px] font-semibold text-ink">{k}</dt>
                  <dd className="mt-1.5 text-[14.5px] leading-relaxed text-slate-600">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section className="border-t border-secondary bg-paper py-16">
        <div className="mx-auto max-w-3xl px-5 text-center sm:px-8">
          <h2 className="font-display text-[26px] font-bold text-ink">Bukan joki, bukan penulis bayangan</h2>
          <p className="mt-3 text-[16px] leading-relaxed text-slate-600">
            Saran AI muncul samar dan baru masuk saat Anda menekan Tab. Parafrase dilarang menambah data atau rujukan baru. Sitasi hanya dari karya nyata yang Anda pilih. Naskah tetap hasil pikiran Anda.
          </p>
        </div>
      </section>

      <ClosingCta title="Bab I bisa dimulai malam ini." body="Gratis dicoba, tanpa kartu kredit, langsung di browser." />
    </PageShell>
  );
}
