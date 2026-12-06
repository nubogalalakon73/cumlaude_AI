import type { Metadata } from "next";
import { PageShell } from "@/components/landing/PageShell";
import { LegalDoc } from "@/components/landing/LegalDoc";

export const metadata: Metadata = {
  title: "Kebijakan Privasi — Cumlaude AI",
  description: "Data apa yang diproses Cumlaude AI, di mana disimpan, dan hak Anda atas data tersebut.",
};

export default function PrivasiPage() {
  return (
    <PageShell testid="page-privasi" eyebrow="Legal" title="Kebijakan Privasi" lead="Ringkasnya: naskah dan PDF Anda tersimpan di perangkat Anda sendiri. Teks hanya dikirim keluar saat Anda memakai fitur AI atau mencari rujukan." cta={false}>
      <LegalDoc
        updated="6 Desember 2026"
        sections={[
          {
            id: "ringkasan",
            title: "Ringkasan",
            body: (
              <>
                <p>Cumlaude AI adalah ruang kerja menulis akademik berbasis web. Kebijakan ini menjelaskan data apa yang kami proses, untuk apa, dan di mana data itu berada, sesuai Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi.</p>
                <p>Saat ini Cumlaude dapat dipakai tanpa akun. Kami tidak meminta nama, email, atau nomor telepon untuk menggunakan ruang kerja.</p>
              </>
            ),
          },
          {
            id: "di-perangkat",
            title: "Data yang tersimpan di perangkat Anda",
            body: (
              <>
                <ul>
                  <li>Naskah, judul, dan daftar pustaka disimpan di penyimpanan lokal browser (localStorage).</li>
                  <li>PDF di Pustaka dibaca langsung di browser. Teks dan berkas aslinya disimpan di IndexedDB browser Anda dan tidak diunggah ke server kami.</li>
                  <li>Preferensi seperti sakelar autocomplete juga disimpan lokal.</li>
                </ul>
                <p>Karena tersimpan di browser, data ini akan hilang jika Anda menghapus data situs, memakai mode penyamaran, atau berganti perangkat. Kami tidak dapat memulihkannya.</p>
              </>
            ),
          },
          {
            id: "dikirim",
            title: "Data yang dikirim saat Anda memakai fitur",
            body: (
              <>
                <p><strong>Fitur AI.</strong> Saat Anda memakai autocomplete, parafrase, perluas argumen, kerangka bab, atau Diskusi AI, potongan teks yang relevan dikirim melalui server kami ke penyedia model AI (Anthropic) untuk diproses. Potongan itu dapat berisi teks di sekitar kursor, teks yang Anda blok, pesan diskusi beserta isi naskah, dan cuplikan PDF dari Pustaka yang relevan dengan permintaan Anda.</p>
                <p><strong>Profil studi.</strong> Bila Anda mengisi profil di Pengaturan, jenjang, program studi, dan institusi Anda ikut dikirim bersama permintaan AI (kecuali autocomplete) agar sarannya sesuai konteks studi Anda. Nama Anda tidak ikut dikirim. Profil disimpan di browser dan bisa dihapus kapan saja dari Pengaturan, tab Data.</p>
                <p><strong>Pencarian rujukan.</strong> Kata kunci pencarian sitasi dikirim langsung dari browser Anda ke OpenAlex (api.openalex.org), katalog karya ilmiah terbuka.</p>
                <p><strong>Hosting.</strong> Situs berjalan di Vercel. Seperti layanan web pada umumnya, server mencatat data teknis permintaan seperti alamat IP, jenis browser, dan waktu akses untuk keamanan dan pemecahan masalah.</p>
              </>
            ),
          },
          {
            id: "penggunaan",
            title: "Untuk apa data dipakai",
            body: (
              <ul>
                <li>Menjalankan fitur yang Anda minta, misalnya memberi saran kalimat atau menjawab pertanyaan.</li>
                <li>Menjaga keamanan layanan dan mencegah penyalahgunaan.</li>
                <li>Kami tidak menjual data Anda dan tidak memakai isi naskah untuk iklan.</li>
              </ul>
            ),
          },
          {
            id: "pihak-ketiga",
            title: "Penyedia layanan pihak ketiga",
            body: (
              <>
                <p>Kami memakai Anthropic (pemrosesan AI), OpenAlex (data rujukan), dan Vercel (hosting). Masing-masing memproses data sesuai kebijakan privasinya sendiri. Ketentuan komersial Anthropic menyatakan bahwa data yang dikirim lewat API tidak dipakai untuk melatih model mereka secara bawaan.</p>
                <p>Data dapat diproses di server di luar Indonesia, mengikuti lokasi infrastruktur penyedia tersebut.</p>
              </>
            ),
          },
          {
            id: "cookie",
            title: "Cookie dan pelacakan",
            body: <p>Cumlaude tidak memasang cookie iklan atau pelacak pihak ketiga. Penyimpanan lokal browser dipakai semata-mata agar naskah dan pustaka Anda tetap ada saat halaman dibuka kembali.</p>,
          },
          {
            id: "hak",
            title: "Hak Anda",
            body: (
              <>
                <p>Anda dapat melihat, mengubah, mengunduh (lewat fitur Unduh Word atau PDF), dan menghapus naskah serta PDF kapan saja langsung dari ruang kerja. Menghapus data situs di pengaturan browser akan menghapus semuanya dari perangkat tersebut.</p>
                <p>Untuk pertanyaan atau permintaan terkait data pribadi, hubungi pengelola Cumlaude AI melalui kanal kontak resmi yang tercantum di situs ini.</p>
              </>
            ),
          },
          {
            id: "perubahan",
            title: "Perubahan kebijakan",
            body: <p>Kebijakan ini akan diperbarui ketika Cumlaude menambah fitur akun dan penyimpanan cloud. Tanggal di bagian atas menunjukkan kapan terakhir diubah. Perubahan penting akan diumumkan di situs.</p>,
          },
        ]}
      />
    </PageShell>
  );
}
