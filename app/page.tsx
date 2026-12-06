import type { Metadata } from "next";
import Link from "next/link";
import { Check, Plus, Search, Sparkles, Wand2 } from "lucide-react";
import { Navbar } from "@/components/landing/Navbar";
import { Mockup } from "@/components/landing/Mockup";
import { CoverSheet } from "@/components/landing/CoverSheet";
import { Logo } from "@/components/landing/Logo";

export const metadata: Metadata = {
  title: "Cumlaude AI — Asisten Penulisan Akademik & Riset Cerdas",
  description:
    "Tulis skripsi, tesis, dan artikel ilmiah lebih cepat tanpa mengorbankan integritas. Autocomplete AI, sitasi jurnal otomatis, parafrase, dan asisten diskusi riset dalam satu ruang kerja.",
};

const btnPrimary =
  "inline-flex items-center justify-center rounded-md bg-primary px-6 py-3.5 text-[16px] font-semibold text-white transition-colors hover:bg-primary-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
const btnQuiet =
  "inline-flex items-center justify-center rounded-md border border-secondary px-6 py-3.5 text-[16px] font-semibold text-ink transition-colors hover:border-highlight hover:bg-mist";

function SectionHead({
  title,
  sub,
  center = false,
  link,
}: {
  title: string;
  sub?: string;
  center?: boolean;
  link?: { href: string; label: string };
}) {
  const head = (
    <div className={center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <h2 className="font-display text-[34px] font-bold leading-[1.15] text-ink sm:text-[42px]">{title}</h2>
      {sub && <p className="mt-4 text-[18px] leading-relaxed text-slate-600">{sub}</p>}
    </div>
  );
  if (!link) return head;
  // Kepala bagian ala portal: judul di kiri, "Selengkapnya" di kanan, satu garis dasar
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 border-b border-secondary pb-6">
      {head}
      <a href={link.href} className="text-[15px] font-semibold text-primary underline-offset-4 hover:underline">
        {link.label}
      </a>
    </div>
  );
}

function GhostVisual() {
  return (
    <div className="rounded-md border border-secondary bg-paper p-6 font-serif text-[15px] leading-[1.85] text-ink">
      Metode campuran dipilih karena memungkinkan peneliti menangkap pola umum sekaligus
      <span className="text-ghost"> pengalaman subjektif responden yang tidak terukur lewat angka semata.</span>
      <span className="ml-1.5 rounded border border-secondary bg-mist px-1.5 py-0.5 font-sans text-[11px] text-ghost">Tab</span>
      <div className="mt-4 flex items-center gap-2 font-sans text-xs text-slate-500">
        <span className="h-1.5 w-1.5 rounded-full bg-primary" /> Saran muncul setelah jeda 1,2 detik
      </div>
    </div>
  );
}

function CiteVisual() {
  return (
    <div className="rounded-md border border-secondary bg-mist p-5">
      <div className="flex items-center gap-2 rounded-lg border border-secondary bg-paper px-3 py-2.5 text-sm text-slate-500">
        <Search size={15} /> pembelajaran daring motivasi mahasiswa
      </div>
      {[
        ["Motivasi belajar mahasiswa dalam pembelajaran daring", "Pratama dkk., 2022. Jurnal Psikologi Pendidikan"],
        ["Online learning engagement in higher education", "Santoso & Hall, 2023. Computers & Education"],
      ].map(([t, a], i) => (
        <div key={t} className="mt-3 rounded-md border border-secondary bg-paper p-4">
          <div className="text-[14px] font-semibold leading-snug text-ink">{t}</div>
          <div className="mt-1 text-xs text-slate-500">{a}</div>
          <div className="mt-3 flex items-center justify-between">
            <code className="rounded bg-mist px-1.5 py-0.5 text-[11px] text-slate-600">{i === 0 ? "(Pratama dkk., 2022)" : "(Santoso & Hall, 2023)"}</code>
            <span className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium text-white ${i === 0 ? "bg-primary" : "bg-highlight"}`}>
              <Plus size={12} /> Sisipkan
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

function RewriteVisual() {
  return (
    <div className="space-y-3">
      <div className="rounded-md border border-secondary bg-paper p-5">
        <div className="text-[13px] font-semibold text-slate-500">Sebelum</div>
        <p className="mt-2 font-serif text-[15px] leading-relaxed text-slate-600">Media sosial berpengaruh pada cara mahasiswa belajar.</p>
        <div className="mt-3 inline-flex items-center gap-0.5 rounded-lg bg-ink p-1 text-[11px] text-slate-200">
          <span className="flex items-center gap-1 rounded px-2 py-1"><Wand2 size={11} /> Parafrase</span>
          <span className="flex items-center gap-1 rounded bg-white/15 px-2 py-1 text-white"><Sparkles size={11} /> Perluas Argumen</span>
        </div>
      </div>
      <div className="rounded-md border border-primary/30 bg-accent-soft p-5">
        <div className="text-[13px] font-semibold text-primary">Sesudah</div>
        <p className="mt-2 font-serif text-[15px] leading-relaxed text-ink">
          Media sosial tidak hanya menjadi sarana hiburan, tetapi juga membentuk ulang kebiasaan belajar mahasiswa: cara mereka mencari informasi, berdiskusi, hingga menilai kredibilitas sumber.
        </p>
      </div>
    </div>
  );
}

function ChatVisual() {
  return (
    <div className="rounded-md border border-secondary bg-mist p-5">
      <div className="flex justify-end">
        <div className="max-w-[80%] rounded-md rounded-br-md bg-ink px-4 py-2.5 text-sm text-white">Apakah alur argumen di Bab 2 sudah runtut?</div>
      </div>
      <div className="mt-4 text-sm leading-relaxed text-slate-700">
        Secara umum sudah, dengan dua catatan:
        <ol className="mt-2 list-decimal space-y-1 pl-5">
          <li>Definisi operasional muncul setelah pembahasan teori. Pindahkan ke awal subbab.</li>
          <li>Paragraf 4 belum menjembatani temuan Wijaya (2024) ke hipotesis Anda.</li>
        </ol>
      </div>
    </div>
  );
}

const CHAPTERS = [
  {
    bab: "Bab I",
    title: "Ghost-text yang melanjutkan kalimat Anda",
    body: "Berhenti sejenak, Cumlaude menawarkan lanjutan 15–25 kata yang mengikuti gaya dan alur tulisan Anda. Tekan Tab untuk menerima, atau terus mengetik untuk mengabaikannya. Anda tetap penulisnya.",
    points: ["Membaca 500 karakter terakhir sebagai konteks", "Muncul samar, tidak pernah memotong fokus", "Bisa dimatikan kapan saja"],
    visual: <GhostVisual />,
  },
  {
    bab: "Bab II",
    title: "Sitasi jurnal, satu klik dari kursor",
    body: "Cari di lebih dari 250 juta karya ilmiah terbuka dari OpenAlex langsung di samping naskah. Sitasi in-text masuk tepat di posisi kursor, dan daftar pustaka APA tersusun rapi dengan sendirinya.",
    points: ["Judul, penulis, tahun, dan abstrak dalam satu kartu", "Daftar pustaka urut abjad dengan hanging indent", "Hapus sitasi, entri pustakanya ikut hilang"],
    visual: <CiteVisual />,
  },
  {
    bab: "Bab III",
    title: "Parafrase dan perluas argumen",
    body: "Blok teks, lalu pilih Parafrase untuk susunan kalimat baru dengan makna yang sama, atau Perluas Argumen untuk menambah penalaran dan implikasi. Sitasi yang sudah ada tetap utuh.",
    points: ["Istilah teknis dan sitasi dipertahankan", "Tidak mengarang data atau rujukan baru", "Hasil langsung bisa diedit"],
    visual: <RewriteVisual />,
  },
  {
    bab: "Bab IV",
    title: "Asisten diskusi yang membaca naskah Anda",
    body: "Tanyakan kerangka tulisan, kelemahan argumen, atau minta ringkasan. Asisten Cumlaude membaca naskah yang sedang dibuka, jadi jawabannya spesifik, bukan nasihat umum.",
    points: ["Susun kerangka bab dalam hitungan detik", "Periksa kerunutan alur argumen", "Ringkas naskah panjang jadi poin inti"],
    visual: <ChatVisual />,
  },
];

const STEPS = [
  { title: "Buat dokumen", body: "Buka ruang kerja dan mulai dokumen baru. Tanpa instalasi, tanpa kartu kredit." },
  { title: "Tulis bersama AI", body: "Ketik seperti biasa. Terima saran dengan Tab, blok teks untuk parafrase, dan sisipkan sitasi dari panel riset." },
  { title: "Rapikan dan selesaikan", body: "Daftar pustaka tersusun otomatis. Diskusikan naskah dengan asisten untuk memastikan argumen Anda kokoh." },
];

const AGENDA = [
  { tile: ["01", "Minggu"], title: "Proposal dan Bab I", body: "Susun latar belakang dan rumusan masalah. Minta asisten membuat kerangka bab sebagai titik awal.", tool: "Asisten diskusi" },
  { tile: ["03", "Minggu"], title: "Tinjauan pustaka", body: "Kumpulkan rujukan tanpa meninggalkan naskah. Sitasi masuk di posisi kursor, pustaka tersusun sendiri.", tool: "Sitasi OpenAlex" },
  { tile: ["07", "Minggu"], title: "Metode dan pembahasan", body: "Bagian terpanjang. Ghost-text menjaga momentum, parafrase merapikan kalimat yang kaku.", tool: "Ghost-text, parafrase" },
  { tile: ["12", "Minggu"], title: "Revisi menjelang sidang", body: "Periksa kerunutan argumen per bab sebelum naskah sampai ke meja pembimbing dan penguji.", tool: "Asisten diskusi" },
];

const INTEGRITY = [
  ["OpenAlex", "Rujukan hanya dari karya ilmiah nyata"],
  ["APA edisi ke-7", "Sitasi in-text dan daftar pustaka"],
  ["Naskah di perangkat", "Tersimpan di browser Anda sendiri"],
  ["Tanpa rujukan karangan", "AI dilarang menambah data atau sumber"],
];

const PERSONAS = [
  { role: "Mahasiswa tingkat akhir", body: "Mulai dari halaman kosong terasa berat. Ghost-text menjaga momentum menulis, dan panel sitasi memangkas waktu bolak-balik antara jurnal dan naskah." },
  { role: "Dosen dan pembimbing", body: "Asisten diskusi memeriksa kerunutan argumen sebelum naskah dikirim ke jurnal, dan daftar pustaka APA tidak perlu lagi disusun manual." },
  { role: "Peneliti", body: "Cari literatur dari OpenAlex tanpa meninggalkan editor. Setiap sitasi tercatat, dan entri yang tidak lagi dipakai hilang sendiri dari daftar pustaka." },
];

const FAQS = [
  ["Apakah Cumlaude AI menuliskan skripsi untuk saya?", "Tidak. Cumlaude dirancang sebagai asisten, bukan penulis bayangan. Saran AI muncul sebagai teks samar yang harus Anda terima secara sadar, dan Anda tetap memegang kendali penuh atas isi serta argumen naskah."],
  ["Dari mana sumber jurnal untuk sitasi?", "Pencarian sitasi memakai OpenAlex, katalog terbuka yang memuat lebih dari 250 juta karya ilmiah dari berbagai penerbit dan repositori di seluruh dunia."],
  ["Gaya sitasi apa yang didukung?", "Saat ini APA edisi ke-7 untuk sitasi in-text dan daftar pustaka. Gaya lain seperti IEEE dan Harvard ada dalam rencana pengembangan."],
  ["Apakah naskah saya aman?", "Naskah tersimpan di browser perangkat Anda. Teks hanya dikirim ke layanan AI saat Anda memakai fitur AI, misalnya autocomplete, parafrase, atau diskusi, dan tidak dipakai untuk iklan."],
  ["Apakah bisa dipakai dalam bahasa Inggris?", "Bisa. Cumlaude mengikuti bahasa yang Anda pakai saat menulis, baik bahasa Indonesia maupun bahasa Inggris."],
  ["Apakah AI bisa mengarang referensi?", "Fitur parafrase dan perluas argumen diinstruksikan untuk tidak menambahkan data atau rujukan baru. Sitasi hanya berasal dari karya nyata yang Anda pilih sendiri di panel OpenAlex."],
];

export default function LandingPage() {
  return (
    <div className="bg-paper text-ink">
      <Navbar />

      <main>
        {/* ---------- Hero: sampul skripsi ---------- */}
        <section data-testid="hero" className="border-b border-secondary">
          <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 py-16 sm:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:py-24">
            <div>
              <h1 className="font-display text-[42px] font-bold leading-[1.08] text-ink sm:text-[58px]">
                Dari halaman kosong sampai sidang, tulis dengan pikiran Anda sendiri.
              </h1>
              <p className="mt-6 max-w-[34em] text-[19px] leading-relaxed text-slate-600">
                Cumlaude AI adalah ruang kerja menulis akademik: saran kalimat yang memahami konteks, sitasi jurnal sekali klik, dan asisten diskusi yang benar-benar membaca naskah Anda.
              </p>
              <div className="mt-9 flex flex-wrap gap-3">
                <Link href="/workspace" data-testid="cta-hero" className={btnPrimary}>
                  Mulai Menulis Gratis
                </Link>
                <a href="#fitur" className={btnQuiet}>
                  Lihat daftar isi
                </a>
              </div>
              <p className="mt-5 text-[15px] text-slate-500">Gratis dicoba, tanpa kartu kredit, langsung di browser.</p>
            </div>
            <CoverSheet />
          </div>
        </section>

        {/* ---------- Jelajah, ala portal kampus ---------- */}
        <section data-testid="trust" className="bg-mist">
          <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
            <h2 className="font-display text-[22px] font-bold text-ink">Jelajah Cumlaude</h2>
            <p className="mt-1 text-[15px] text-slate-600">Temukan jalan pintas sesuai kebutuhan Anda.</p>
            <ul className="mt-6 grid gap-px overflow-hidden rounded-md border border-secondary bg-secondary sm:grid-cols-2 lg:grid-cols-4">
              {[
                ["Untuk mahasiswa", "Skripsi, tesis, dan disertasi, dari S1 hingga S3.", "#untuk-siapa"],
                ["Untuk dosen", "Artikel jurnal dan bahan ajar di sela mengajar.", "#untuk-siapa"],
                ["Sumber rujukan", "250 juta+ karya ilmiah terbuka dari OpenAlex.", "#fitur"],
                ["Privasi naskah", "Naskah tersimpan di perangkat Anda sendiri.", "#faq"],
              ].map(([title, body, href]) => (
                <li key={title} className="bg-paper">
                  <a href={href} className="block h-full p-5 transition-colors hover:bg-accent-soft">
                    <div className="text-[16px] font-semibold text-primary">{title}</div>
                    <div className="mt-1.5 text-[15px] leading-snug text-slate-600">{body}</div>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ---------- Daftar isi + bab fitur ---------- */}
        <section id="fitur" data-testid="features" className="scroll-mt-28 py-24">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr]">
              <SectionHead title="Daftar isi" sub="Empat alat dalam satu ruang kerja. Tidak perlu lompat antar-tab dan aplikasi." />
              <ol className="self-end font-display text-[19px] text-ink">
                {CHAPTERS.map((c, i) => (
                  <li key={c.bab}>
                    <a href={`#bab-${i + 1}`} className="flex items-end py-2.5 transition-colors hover:text-primary">
                      <span className="w-20 shrink-0 font-bold text-primary">{c.bab}</span>
                      <span>{c.title}</span>
                      <span className="toc-leader" aria-hidden="true" />
                      <span className="text-slate-500">{i + 1}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </div>

            <div className="mt-24 space-y-28">
              {CHAPTERS.map((c, i) => (
                <article key={c.bab} id={`bab-${i + 1}`} data-testid="feature" className="scroll-mt-28 grid items-start gap-10 lg:grid-cols-2 lg:gap-16">
                  <div className={i % 2 === 1 ? "lg:order-2" : ""}>
                    <div className="font-display text-[20px] font-bold italic text-highlight">{c.bab}</div>
                    <h3 className="mt-2 font-display text-[30px] font-bold leading-tight text-ink sm:text-[34px]">{c.title}</h3>
                    <p className="mt-4 max-w-[36em] text-[17px] leading-relaxed text-slate-600">{c.body}</p>
                    <ul className="mt-6 space-y-2.5">
                      {c.points.map((p) => (
                        <li key={p} className="flex items-start gap-2.5 text-[16px] text-ink">
                          <Check size={18} className="mt-0.5 shrink-0 text-primary" /> {p}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className={i % 2 === 1 ? "lg:order-1" : ""}>{c.visual}</div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- Ruang kerja utuh ---------- */}
        <section className="border-y border-secondary bg-mist py-20">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <SectionHead title="Semua bab bertemu di satu layar" sub="Daftar naskah di kiri, kertas di tengah, panel riset di kanan." />
            <div className="mt-10">
              <Mockup />
            </div>
          </div>
        </section>

        {/* ---------- Agenda menulis, pola "Agenda Kegiatan" portal kampus ---------- */}
        <section id="agenda" data-testid="agenda" className="scroll-mt-28 py-24">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <SectionHead
              title="Agenda menulis skripsi"
              sub="Contoh satu semester. Di setiap tahap, ada alat Cumlaude yang paling membantu."
              link={{ href: "#fitur", label: "Lihat semua alat" }}
            />
            <ol className="divide-y divide-secondary border-b border-secondary">
              {AGENDA.map((a) => (
                <li key={a.title} className="grid grid-cols-[72px_1fr] items-start gap-5 py-7 sm:grid-cols-[88px_1fr_220px] sm:gap-8">
                  <div className="rounded-md border border-secondary bg-paper text-center">
                    <div className="rounded-t-md bg-primary py-1 text-[12px] font-semibold text-white">{a.tile[1]}</div>
                    <div className="py-2 font-display text-[30px] font-bold leading-none text-ink">{a.tile[0]}</div>
                  </div>
                  <div>
                    <h3 className="font-display text-[22px] font-bold leading-snug text-ink">{a.title}</h3>
                    <p className="mt-1.5 max-w-[38em] text-[16px] leading-relaxed text-slate-600">{a.body}</p>
                  </div>
                  <div className="col-start-2 text-[14px] text-slate-500 sm:col-start-3 sm:pt-1.5 sm:text-right">
                    Dibantu oleh <span className="font-semibold text-primary">{a.tool}</span>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ---------- Cara kerja (urutan sungguhan) ---------- */}
        <section id="cara-kerja" data-testid="how" className="scroll-mt-28 border-t border-secondary bg-mist py-24">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <SectionHead title="Tiga langkah menuju naskah rapi" />
            <ol className="relative mt-14 grid gap-10 md:grid-cols-3">
              <span className="absolute left-0 right-0 top-[22px] hidden h-px bg-secondary md:block" aria-hidden="true" />
              {STEPS.map((s, i) => (
                <li key={s.title} className="relative">
                  <span className="relative grid h-11 w-11 place-items-center rounded-full border-2 border-primary bg-mist font-display text-[20px] font-bold text-primary">
                    {i + 1}
                  </span>
                  <h3 className="mt-5 text-[20px] font-semibold text-ink">{s.title}</h3>
                  <p className="mt-2 max-w-[30em] text-[16px] leading-relaxed text-slate-600">{s.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ---------- Untuk siapa ---------- */}
        <section id="untuk-siapa" data-testid="testimonials" className="scroll-mt-28 border-t border-secondary py-24">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <SectionHead title="Dibuat untuk ritme kerja akademik" sub="Tiga peran, satu kebutuhan: naskah yang jujur dan rapi." link={{ href: "/workspace", label: "Coba sesuai peran Anda" }} />
            <div className="mt-12 grid gap-12 lg:grid-cols-[1.25fr_1fr]">
              <article className="border-l-2 border-primary pl-7">
                <div className="text-[13px] font-semibold text-highlight">Paling sering memakai</div>
                <h3 className="mt-2 font-display text-[32px] font-bold leading-tight text-ink">{PERSONAS[0].role}</h3>
                <p className="mt-4 max-w-[36em] text-[18px] leading-relaxed text-slate-600">{PERSONAS[0].body}</p>
                <div className="mt-7 grid max-w-md grid-cols-2 gap-px overflow-hidden rounded-md border border-secondary bg-secondary text-[14px]">
                  <div className="bg-paper p-4"><div className="font-display text-[26px] font-bold text-primary">S1–S3</div><div className="mt-1 text-slate-600">Skripsi, tesis, disertasi</div></div>
                  <div className="bg-paper p-4"><div className="font-display text-[26px] font-bold text-primary">Tab</div><div className="mt-1 text-slate-600">Satu tombol menerima saran</div></div>
                </div>
              </article>
              <div className="divide-y divide-secondary border-y border-secondary">
                {PERSONAS.slice(1).map((p) => (
                  <article key={p.role} className="py-7">
                    <h4 className="font-display text-[22px] font-bold text-ink">{p.role}</h4>
                    <p className="mt-2.5 text-[16px] leading-relaxed text-slate-600">{p.body}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ---------- Harga ---------- */}
        <section id="harga" data-testid="pricing" className="scroll-mt-28 bg-mist py-24">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <SectionHead title="Mulai gratis, naik kelas saat siap" center />
            <div className="mx-auto mt-14 grid max-w-4xl overflow-hidden rounded-md border border-secondary bg-paper md:grid-cols-2">
              <div className="p-8 md:border-r md:border-secondary">
                <h3 className="font-display text-[24px] font-bold text-ink">Gratis</h3>
                <p className="mt-1 text-[15px] text-slate-600">Untuk mencoba dan tugas harian</p>
                <div className="mt-6 font-display text-[48px] font-bold leading-none text-ink">
                  Rp0
                </div>
                <ul className="mt-8 space-y-3 text-[16px] text-ink">
                  {["Editor akademik tanpa batas dokumen", "Pencarian sitasi OpenAlex", "Daftar pustaka APA otomatis", "Kuota harian fitur AI"].map((x) => (
                    <li key={x} className="flex gap-2.5"><Check size={18} className="mt-0.5 shrink-0 text-primary" /> {x}</li>
                  ))}
                </ul>
                <Link href="/workspace" data-testid="cta" className={`${btnQuiet} mt-8 w-full`}>
                  Mulai Menulis Gratis
                </Link>
              </div>
              <div className="border-t border-secondary bg-accent-soft/50 p-8 md:border-t-0">
                <div className="flex items-baseline justify-between">
                  <h3 className="font-display text-[24px] font-bold text-ink">Pro</h3>
                  <span className="text-[14px] font-semibold text-primary">Segera hadir</span>
                </div>
                <p className="mt-1 text-[15px] text-slate-600">Untuk skripsi, tesis, dan riset serius</p>
                <div className="mt-6 font-display text-[48px] font-bold leading-none text-ink">
                  Rp49rb<span className="ml-1 font-sans text-[16px] font-normal text-slate-600">per bulan</span>
                </div>
                <ul className="mt-8 space-y-3 text-[16px] text-ink">
                  {["Semua fitur Gratis", "Fitur AI tanpa batas harian", "Model AI paling cerdas untuk diskusi riset", "Duluan mencoba ekspor Word/PDF dan gaya sitasi lain"].map((x) => (
                    <li key={x} className="flex gap-2.5"><Check size={18} className="mt-0.5 shrink-0 text-primary" /> {x}</li>
                  ))}
                </ul>
                <Link href="/workspace" data-testid="cta" className={`${btnPrimary} mt-8 w-full`}>
                  Coba Sekarang
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ---------- FAQ ---------- */}
        <section id="faq" data-testid="faq" className="scroll-mt-28 py-24">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr]">
            <SectionHead title="Pertanyaan yang sering diajukan" sub="Tidak menemukan jawaban? Coba langsung ruang kerjanya, gratis." />
            <div className="border-t border-secondary">
              {FAQS.map(([q, a], i) => (
                <details key={q} className="faq-item border-b border-secondary" open={i === 0}>
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-left text-[17px] font-semibold text-ink transition-colors hover:text-primary">
                    {q}
                    <Plus size={20} className="faq-icon shrink-0 text-primary transition-transform" />
                  </summary>
                  <p className="max-w-[40em] pb-6 text-[16px] leading-relaxed text-slate-600">{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- Komitmen integritas, pola strip lencana portal ---------- */}
        <section id="integritas" data-testid="integrity" className="scroll-mt-28 border-t border-secondary py-12">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <h2 className="font-display text-[22px] font-bold text-ink">Komitmen integritas akademik</h2>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {INTEGRITY.map(([k, v]) => (
                <li key={k} className="flex items-start gap-3 rounded-md border border-secondary bg-paper p-4">
                  <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-accent-soft text-primary">
                    <Check size={15} />
                  </span>
                  <span>
                    <span className="block text-[15px] font-semibold text-ink">{k}</span>
                    <span className="mt-0.5 block text-[14px] leading-snug text-slate-600">{v}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ---------- Penutup ---------- */}
        <section className="bg-primary">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 px-5 py-16 sm:px-8 md:flex-row md:items-center">
            <div>
              <h2 className="font-display text-[34px] font-bold leading-tight text-white sm:text-[40px]">Naskah berikutnya dimulai hari ini.</h2>
              <p className="mt-3 max-w-[34em] text-[18px] leading-relaxed text-white/85">Buka ruang kerja, tulis kalimat pertama, dan biarkan Cumlaude menemani sampai titik terakhir.</p>
            </div>
            <Link
              href="/workspace"
              data-testid="cta"
              className="shrink-0 rounded-md bg-paper px-7 py-3.5 text-[16px] font-semibold text-primary transition-colors hover:bg-accent-soft"
            >
              Mulai Menulis Gratis
            </Link>
          </div>
        </section>
      </main>

      {/* ---------- Footer gaya institusi ---------- */}
      <footer data-testid="footer" className="bg-ink text-white/75">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <div className="[&_span]:text-white!">
              <Logo motto />
            </div>
            <p className="mt-5 max-w-xs text-[15px] leading-relaxed">Ruang kerja menulis akademik dan riset untuk mahasiswa, dosen, dan peneliti Indonesia.</p>
          </div>
          {[
            ["Produk", [["Fitur", "#fitur"], ["Harga", "#harga"], ["Ruang kerja", "/workspace"]]],
            ["Pelajari", [["Cara kerja", "#cara-kerja"], ["Untuk siapa", "#untuk-siapa"], ["FAQ", "#faq"]]],
            ["Integritas", [["Sumber rujukan OpenAlex", "https://openalex.org"], ["Privasi naskah", "#faq"]]],
          ].map(([title, links]) => (
            <div key={title as string}>
              <h4 className="text-[15px] font-semibold text-white">{title as string}</h4>
              <ul className="mt-4 space-y-2.5 text-[15px]">
                {(links as string[][]).map(([l, h]) => (
                  <li key={l}>
                    <a href={h} className="transition-colors hover:text-white" {...(h.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}>
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-white/15">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-6 text-[14px] sm:px-8">
            <span>© 2026 Cumlaude AI</span>
            <span className="font-display italic">Scribere est cogitare. Menulis adalah berpikir.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
