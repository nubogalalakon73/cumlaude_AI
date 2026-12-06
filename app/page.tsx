import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpenCheck,
  Check,
  FilePlus2,
  GraduationCap,
  Library,
  Lock,
  MessagesSquare,
  PenLine,
  Plus,
  Quote,
  Search,
  ShieldCheck,
  Sparkles,
  Wand2,
} from "lucide-react";
import { Navbar } from "@/components/landing/Navbar";
import { Mockup } from "@/components/landing/Mockup";
import { Logo } from "@/components/landing/Logo";

export const metadata: Metadata = {
  title: "Cumlaude AI — Asisten Penulisan Akademik & Riset Cerdas",
  description:
    "Tulis skripsi, tesis, dan artikel ilmiah lebih cepat tanpa mengorbankan integritas. Autocomplete AI, sitasi jurnal otomatis, parafrase, dan asisten diskusi riset dalam satu ruang kerja.",
};

function Cta({ children, variant = "primary", testId = "cta" }: { children: React.ReactNode; variant?: "primary" | "ghost"; testId?: string }) {
  return (
    <Link
      href="/workspace"
      data-testid={testId}
      className={
        variant === "primary"
          ? "inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-[15px] font-semibold text-white shadow-lg shadow-primary/25 transition hover:-translate-y-0.5 hover:bg-primary-dark"
          : "inline-flex items-center gap-2 rounded-xl border border-secondary bg-paper px-6 py-3.5 text-[15px] font-semibold text-ink transition hover:border-highlight hover:bg-mist"
      }
    >
      {children}
    </Link>
  );
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-primary">{children}</p>;
}

function SectionTitle({ eyebrow, title, sub }: { eyebrow: string; title: string; sub?: string }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className="mt-3 font-display text-[32px] font-semibold leading-tight tracking-tight text-ink sm:text-[40px]">{title}</h2>
      {sub && <p className="mt-4 text-[17px] leading-relaxed text-slate-600">{sub}</p>}
    </div>
  );
}

/* ---------- Visual kecil per fitur ---------- */

function GhostVisual() {
  return (
    <div className="rounded-2xl border border-secondary bg-paper p-6 font-serif text-[15px] leading-[1.85] text-ink shadow-sm">
      Metode campuran dipilih karena memungkinkan peneliti menangkap pola umum sekaligus
      <span className="text-ghost"> pengalaman subjektif responden yang tidak terukur lewat angka semata.</span>
      <span className="ml-1.5 rounded border border-secondary bg-mist px-1.5 py-0.5 font-sans text-[11px] text-ghost">Tab</span>
      <div className="mt-4 flex items-center gap-2 font-sans text-xs text-slate-500">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" /> Saran muncul setelah jeda 1,2 detik
      </div>
    </div>
  );
}

function CiteVisual() {
  return (
    <div className="rounded-2xl border border-secondary bg-mist p-5 shadow-sm">
      <div className="flex items-center gap-2 rounded-lg border border-secondary bg-paper px-3 py-2.5 text-sm text-slate-500">
        <Search size={15} /> pembelajaran daring motivasi mahasiswa
      </div>
      {[
        ["Motivasi belajar mahasiswa dalam pembelajaran daring", "Pratama dkk. · 2022 · Jurnal Psikologi Pendidikan"],
        ["Online learning engagement in higher education", "Santoso & Hall · 2023 · Computers & Education"],
      ].map(([t, a], i) => (
        <div key={t} className="mt-3 rounded-xl border border-secondary bg-paper p-4">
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
      <div className="rounded-2xl border border-secondary bg-paper p-5 shadow-sm">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Sebelum</div>
        <p className="mt-2 font-serif text-[15px] leading-relaxed text-slate-600">Media sosial berpengaruh pada cara mahasiswa belajar.</p>
        <div className="mt-3 inline-flex items-center gap-0.5 rounded-lg bg-ink p-1 text-[11px] text-slate-200">
          <span className="flex items-center gap-1 rounded px-2 py-1"><Wand2 size={11} /> Parafrase</span>
          <span className="flex items-center gap-1 rounded bg-white/15 px-2 py-1 text-white"><Sparkles size={11} /> Perluas Argumen</span>
        </div>
      </div>
      <div className="rounded-2xl border border-primary/30 bg-accent-soft p-5 shadow-sm">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-primary">Sesudah</div>
        <p className="mt-2 font-serif text-[15px] leading-relaxed text-ink">
          Media sosial tidak hanya menjadi sarana hiburan, tetapi juga membentuk ulang kebiasaan belajar mahasiswa: cara mereka mencari informasi, berdiskusi, hingga menilai kredibilitas sumber.
        </p>
      </div>
    </div>
  );
}

function ChatVisual() {
  return (
    <div className="rounded-2xl border border-secondary bg-mist p-5 shadow-sm">
      <div className="flex justify-end">
        <div className="max-w-[80%] rounded-2xl rounded-br-md bg-ink px-4 py-2.5 text-sm text-white">Apakah alur argumen di Bab 2 sudah runtut?</div>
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

const FEATURES = [
  {
    icon: PenLine,
    tag: "AI Ghost-Text Autocomplete",
    title: "Lanjutkan kalimat tanpa kehilangan suara Anda",
    body: "Berhenti sejenak, Cumlaude menawarkan lanjutan 15–25 kata yang mengikuti gaya dan alur tulisan Anda. Tekan Tab untuk menerima, atau terus mengetik untuk mengabaikannya. Anda tetap penulisnya.",
    points: ["Membaca 500 karakter terakhir sebagai konteks", "Muncul samar, tidak pernah memotong fokus", "Bisa dimatikan kapan saja"],
    visual: <GhostVisual />,
  },
  {
    icon: Library,
    tag: "Sitasi Jurnal Otomatis",
    title: "Rujukan kredibel, satu klik dari kursor",
    body: "Cari di lebih dari 250 juta karya ilmiah terbuka dari OpenAlex langsung di samping naskah. Sitasi in-text masuk tepat di posisi kursor, dan daftar pustaka APA tersusun rapi dengan sendirinya.",
    points: ["Judul, penulis, tahun, dan abstrak dalam satu kartu", "Daftar pustaka urut abjad dengan hanging indent", "Hapus sitasi, entri pustakanya ikut hilang"],
    visual: <CiteVisual />,
  },
  {
    icon: Wand2,
    tag: "Parafrase & Perluas Argumen",
    title: "Kalimat datar jadi argumen yang bertenaga",
    body: "Blok teks, lalu pilih Parafrase untuk susunan kalimat baru dengan makna yang sama, atau Perluas Argumen untuk menambah penalaran dan implikasi. Sitasi yang sudah ada tetap utuh.",
    points: ["Istilah teknis dan sitasi dipertahankan", "Tidak mengarang data atau rujukan baru", "Hasil langsung bisa diedit"],
    visual: <RewriteVisual />,
  },
  {
    icon: MessagesSquare,
    tag: "Asisten Diskusi Riset",
    title: "Teman diskusi yang sudah membaca naskah Anda",
    body: "Tanyakan kerangka tulisan, kelemahan argumen, atau minta ringkasan. Asisten Cumlaude membaca naskah yang sedang dibuka, jadi jawabannya spesifik, bukan nasihat umum.",
    points: ["Susun kerangka bab dalam hitungan detik", "Periksa kerunutan alur argumen", "Ringkas naskah panjang jadi poin inti"],
    visual: <ChatVisual />,
  },
];

const STEPS = [
  { icon: FilePlus2, title: "Buat dokumen", body: "Buka ruang kerja dan mulai dokumen baru. Tanpa instalasi, tanpa kartu kredit." },
  { icon: PenLine, title: "Tulis bersama AI", body: "Ketik seperti biasa. Terima saran dengan Tab, blok teks untuk parafrase, dan sisipkan sitasi dari panel riset." },
  { icon: BookOpenCheck, title: "Rapikan & selesaikan", body: "Daftar pustaka tersusun otomatis. Diskusikan naskah dengan asisten AI untuk memastikan argumen Anda kokoh." },
];

const PERSONAS = [
  {
    role: "Mahasiswa tingkat akhir",
    need: "Mengejar tenggat skripsi",
    body: "Mulai dari halaman kosong terasa berat. Ghost-text membantu menjaga momentum menulis, sementara panel sitasi memangkas waktu bolak-balik antara jurnal dan naskah.",
  },
  {
    role: "Dosen & pembimbing",
    need: "Menulis artikel di sela mengajar",
    body: "Asisten diskusi bisa memeriksa kerunutan argumen sebelum naskah dikirim ke jurnal, dan daftar pustaka APA tidak perlu lagi disusun manual.",
  },
  {
    role: "Peneliti",
    need: "Mengelola banyak rujukan",
    body: "Cari literatur dari OpenAlex tanpa meninggalkan editor. Setiap sitasi tercatat, dan entri yang tidak lagi dipakai otomatis hilang dari daftar pustaka.",
  },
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
        {/* ---------- Hero ---------- */}
        <section data-testid="hero" className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-x-0 top-0 -z-0 h-[560px] bg-[radial-gradient(60%_60%_at_50%_0%,rgba(17,98,172,0.10),transparent)]" />
          <div className="relative mx-auto max-w-6xl px-5 pb-20 pt-16 sm:px-8 sm:pt-24">
            <div className="mx-auto max-w-3xl text-center">
              <span className="inline-flex items-center gap-2 rounded-full border border-secondary bg-paper px-3.5 py-1.5 text-[13px] font-medium text-slate-600">
                <Sparkles size={14} className="text-primary" /> Asisten Penulisan Akademik & Riset Cerdas
              </span>
              <h1 className="mt-6 font-display text-[40px] font-semibold leading-[1.08] tracking-tight text-ink sm:text-[60px]">
                Tulis karya ilmiah lebih cepat, <span className="text-primary">tetap dengan pikiran Anda sendiri.</span>
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-[18px] leading-relaxed text-slate-600">
                Cumlaude AI menemani dari kalimat pertama hingga daftar pustaka: autocomplete yang memahami konteks, sitasi jurnal sekali klik, dan asisten diskusi yang benar-benar membaca naskah Anda.
              </p>
              <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
                <Cta testId="cta-hero">
                  Mulai Menulis Gratis <ArrowRight size={17} />
                </Cta>
                <a href="#fitur" className="inline-flex items-center gap-2 rounded-xl px-5 py-3.5 text-[15px] font-semibold text-slate-700 transition hover:text-primary">
                  Lihat fiturnya
                </a>
              </div>
              <p className="mt-4 text-[13px] text-slate-500">Gratis untuk dicoba · Tanpa kartu kredit · Tanpa instalasi</p>
            </div>
            <div className="mx-auto mt-16 max-w-5xl">
              <Mockup />
            </div>
          </div>
        </section>

        {/* ---------- Trust bar ---------- */}
        <section data-testid="trust" className="border-y border-secondary/60 bg-mist">
          <div className="mx-auto grid max-w-6xl gap-6 px-5 py-10 sm:px-8 md:grid-cols-[auto_1fr] md:items-center">
            <p className="text-sm font-semibold text-slate-600">Dirancang untuk dunia akademik</p>
            <ul className="grid grid-cols-2 gap-4 text-sm text-slate-700 lg:grid-cols-4">
              {[
                [GraduationCap, "Mahasiswa S1 hingga S3"],
                [BookOpenCheck, "Dosen & pembimbing"],
                [Library, "250 juta+ karya ilmiah via OpenAlex"],
                [ShieldCheck, "Naskah tersimpan di perangkat Anda"],
              ].map(([Icon, label]) => {
                const I = Icon as typeof GraduationCap;
                return (
                  <li key={label as string} className="flex items-center gap-2.5">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-paper text-primary ring-1 ring-secondary/80">
                      <I size={16} />
                    </span>
                    {label as string}
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* ---------- Fitur ---------- */}
        <section id="fitur" data-testid="features" className="scroll-mt-20 py-24">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <SectionTitle
              eyebrow="Fitur"
              title="Empat alat, satu ruang kerja yang tenang"
              sub="Semua yang Anda butuhkan untuk menulis akademik ada di satu layar. Tidak perlu lompat antar-tab dan aplikasi."
            />
            <div className="mt-20 space-y-24">
              {FEATURES.map((f, i) => (
                <div key={f.tag} data-testid="feature" className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
                  <div className={i % 2 === 1 ? "lg:order-2" : ""}>
                    <span className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-3 py-1 text-[13px] font-semibold text-primary">
                      <f.icon size={14} /> {f.tag}
                    </span>
                    <h3 className="mt-4 font-display text-[28px] font-semibold leading-tight tracking-tight text-ink sm:text-[32px]">{f.title}</h3>
                    <p className="mt-4 text-[16.5px] leading-relaxed text-slate-600">{f.body}</p>
                    <ul className="mt-6 space-y-2.5">
                      {f.points.map((p) => (
                        <li key={p} className="flex items-start gap-2.5 text-[15px] text-slate-700">
                          <Check size={17} className="mt-0.5 shrink-0 text-primary" /> {p}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className={`transition duration-300 hover:-translate-y-1 ${i % 2 === 1 ? "lg:order-1" : ""}`}>{f.visual}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- Cara kerja ---------- */}
        <section id="cara-kerja" data-testid="how" className="scroll-mt-20 bg-mist py-24">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <SectionTitle eyebrow="Cara Kerja" title="Dari halaman kosong ke naskah rapi dalam 3 langkah" />
            <ol className="mt-16 grid gap-6 md:grid-cols-3">
              {STEPS.map((s, i) => (
                <li key={s.title} className="relative rounded-2xl border border-secondary bg-paper p-7 transition hover:border-highlight hover:shadow-lg hover:shadow-highlight/10">
                  <span className="font-display text-5xl font-semibold text-secondary">0{i + 1}</span>
                  <span className="absolute right-6 top-7 grid h-11 w-11 place-items-center rounded-xl bg-accent-soft text-primary">
                    <s.icon size={20} />
                  </span>
                  <h3 className="mt-4 text-[19px] font-semibold text-ink">{s.title}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-slate-600">{s.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ---------- Untuk siapa (pengganti testimoni sampai ada testimoni asli) ---------- */}
        <section data-testid="testimonials" className="py-24">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <SectionTitle eyebrow="Untuk Siapa" title="Dibuat untuk ritme kerja akademik" sub="Begini Cumlaude membantu di setiap peran." />
            <div className="mt-16 grid gap-6 md:grid-cols-3">
              {PERSONAS.map((p) => (
                <figure key={p.role} className="flex flex-col rounded-2xl border border-secondary bg-paper p-7 transition hover:border-highlight">
                  <Quote size={22} className="text-highlight" />
                  <blockquote className="mt-4 flex-1 font-serif text-[16px] leading-relaxed text-ink">{p.body}</blockquote>
                  <figcaption className="mt-6 border-t border-secondary/70 pt-4">
                    <div className="text-[15px] font-semibold text-ink">{p.role}</div>
                    <div className="text-[13px] text-slate-500">{p.need}</div>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- Harga ---------- */}
        <section id="harga" data-testid="pricing" className="scroll-mt-20 bg-mist py-24">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <SectionTitle eyebrow="Harga" title="Mulai gratis, naik kelas saat siap" />
            <div className="mx-auto mt-16 grid max-w-4xl gap-6 md:grid-cols-2">
              <div className="rounded-2xl border border-secondary bg-paper p-8">
                <h3 className="text-lg font-semibold text-ink">Gratis</h3>
                <p className="mt-1 text-sm text-slate-500">Untuk mencoba dan tugas harian</p>
                <div className="mt-6 flex items-baseline gap-1">
                  <span className="font-display text-5xl font-semibold text-ink">Rp0</span>
                  <span className="text-sm text-slate-500">/selamanya</span>
                </div>
                <ul className="mt-8 space-y-3 text-[15px] text-slate-700">
                  {["Editor akademik tanpa batas dokumen", "Pencarian sitasi OpenAlex", "Daftar pustaka APA otomatis", "Kuota harian fitur AI"].map((x) => (
                    <li key={x} className="flex gap-2.5"><Check size={17} className="mt-0.5 shrink-0 text-primary" /> {x}</li>
                  ))}
                </ul>
                <div className="mt-8">
                  <Link href="/workspace" data-testid="cta" className="block rounded-xl border border-secondary py-3 text-center text-[15px] font-semibold text-ink transition hover:border-highlight hover:bg-mist">
                    Mulai Menulis Gratis
                  </Link>
                </div>
              </div>
              <div className="relative rounded-2xl border-2 border-primary bg-paper p-8 shadow-xl shadow-primary/10">
                <span className="absolute -top-3 right-8 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-white">Segera hadir</span>
                <h3 className="text-lg font-semibold text-ink">Pro</h3>
                <p className="mt-1 text-sm text-slate-500">Untuk skripsi, tesis, dan riset serius</p>
                <div className="mt-6 flex items-baseline gap-1">
                  <span className="font-display text-5xl font-semibold text-ink">Rp49rb</span>
                  <span className="text-sm text-slate-500">/bulan</span>
                </div>
                <ul className="mt-8 space-y-3 text-[15px] text-slate-700">
                  {["Semua fitur Gratis", "Fitur AI tanpa batas harian", "Model AI paling cerdas untuk diskusi riset", "Prioritas fitur baru: ekspor Word/PDF, gaya sitasi lain"].map((x) => (
                    <li key={x} className="flex gap-2.5"><Check size={17} className="mt-0.5 shrink-0 text-primary" /> {x}</li>
                  ))}
                </ul>
                <div className="mt-8">
                  <Link href="/workspace" data-testid="cta" className="block rounded-xl bg-primary py-3 text-center text-[15px] font-semibold text-white shadow-lg shadow-primary/25 transition hover:bg-primary-dark">
                    Coba Sekarang
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ---------- FAQ ---------- */}
        <section id="faq" data-testid="faq" className="scroll-mt-20 py-24">
          <div className="mx-auto max-w-3xl px-5 sm:px-8">
            <SectionTitle eyebrow="FAQ" title="Pertanyaan yang sering diajukan" />
            <div className="mt-12 divide-y divide-secondary/70 rounded-2xl border border-secondary bg-paper">
              {FAQS.map(([q, a], i) => (
                <details key={q} className="faq-item group px-6" open={i === 0}>
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-left text-[16px] font-semibold text-ink transition hover:text-primary">
                    {q}
                    <Plus size={18} className="faq-icon shrink-0 text-highlight transition-transform" />
                  </summary>
                  <p className="pb-5 text-[15px] leading-relaxed text-slate-600">{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- CTA penutup ---------- */}
        <section className="px-5 pb-24 sm:px-8">
          <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl bg-primary px-8 py-16 text-center sm:px-16">
            <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-highlight/40 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
            <h2 className="relative font-display text-[32px] font-semibold leading-tight text-white sm:text-[42px]">Naskah berikutnya Anda dimulai hari ini.</h2>
            <p className="relative mx-auto mt-4 max-w-xl text-[17px] leading-relaxed text-white/85">Buka ruang kerja, tulis kalimat pertama, dan biarkan Cumlaude menemani sampai titik terakhir.</p>
            <Link
              href="/workspace"
              data-testid="cta"
              className="relative mt-8 inline-flex items-center gap-2 rounded-xl bg-paper px-7 py-3.5 text-[15px] font-semibold text-primary shadow-lg transition hover:-translate-y-0.5"
            >
              Mulai Menulis Gratis <ArrowRight size={17} />
            </Link>
          </div>
        </section>
      </main>

      {/* ---------- Footer ---------- */}
      <footer data-testid="footer" className="border-t border-secondary/70 bg-mist">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-600">Asisten penulisan akademik & riset cerdas untuk mahasiswa, dosen, dan peneliti Indonesia.</p>
          </div>
          {[
            ["Produk", [["Fitur", "#fitur"], ["Harga", "#harga"], ["Ruang Kerja", "/workspace"]]],
            ["Pelajari", [["Cara Kerja", "#cara-kerja"], ["FAQ", "#faq"]]],
            ["Integritas", [["Sitasi dari OpenAlex", "https://openalex.org"], ["Naskah di perangkat Anda", "#faq"]]],
          ].map(([title, links]) => (
            <div key={title as string}>
              <h4 className="text-sm font-semibold text-ink">{title as string}</h4>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-600">
                {(links as string[][]).map(([l, h]) => (
                  <li key={l}>
                    <a href={h} className="transition hover:text-primary" {...(h.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}>
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-secondary/70">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-6 text-[13px] text-slate-500 sm:px-8">
            <span>© 2026 Cumlaude AI. Seluruh hak dilindungi.</span>
            <span className="flex items-center gap-1.5"><Lock size={13} /> Dibangun dengan integritas akademik</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
