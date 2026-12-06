import type { Metadata } from "next";
import { PageShell } from "@/components/landing/PageShell";
import { LegalDoc } from "@/components/landing/LegalDoc";

export const metadata: Metadata = {
  title: "Syarat Layanan — Cumlaude AI",
  description: "Ketentuan penggunaan Cumlaude AI, termasuk integritas akademik dan batas tanggung jawab.",
};

export default function SyaratPage() {
  return (
    <PageShell testid="page-syarat" eyebrow="Legal" title="Syarat Layanan" lead="Dengan memakai Cumlaude AI, Anda menyetujui ketentuan berikut. Bacalah, terutama bagian integritas akademik." cta={false}>
      <LegalDoc
        updated="6 Desember 2026"
        sections={[
          {
            id: "layanan",
            title: "Tentang layanan",
            body: <p>Cumlaude AI menyediakan ruang kerja menulis akademik berbasis web dengan fitur bantuan AI, pencarian rujukan, pustaka PDF, pemeriksaan klaim, dan ekspor naskah. Layanan dapat berubah, bertambah, atau dihentikan sebagian dari waktu ke waktu.</p>,
          },
          {
            id: "integritas",
            title: "Integritas akademik",
            body: (
              <>
                <p>Cumlaude adalah alat bantu, bukan pengganti pemikiran Anda. Anda bertanggung jawab penuh atas isi naskah, termasuk keaslian argumen, ketepatan kutipan, dan kepatuhan pada aturan kampus, pembimbing, atau jurnal tujuan.</p>
                <ul>
                  <li>Periksa setiap saran AI sebelum diterima. AI dapat keliru.</li>
                  <li>Pastikan setiap sitasi memang mendukung klaim Anda. Fitur Review dan Telusuri klaim membantu, tetapi tidak menjamin.</li>
                  <li>Ikuti kebijakan institusi Anda tentang penggunaan AI, termasuk kewajiban mengungkapkannya bila diminta.</li>
                </ul>
              </>
            ),
          },
          {
            id: "larangan",
            title: "Penggunaan yang dilarang",
            body: (
              <ul>
                <li>Menjual jasa penulisan karya ilmiah atas nama orang lain (joki) menggunakan layanan ini.</li>
                <li>Memalsukan data penelitian, kutipan, atau rujukan.</li>
                <li>Mengunggah konten yang melanggar hukum atau hak cipta pihak lain tanpa izin.</li>
                <li>Mengganggu, membebani secara berlebihan, atau mencoba membobol layanan.</li>
              </ul>
            ),
          },
          {
            id: "konten",
            title: "Konten dan hak cipta",
            body: <p>Naskah yang Anda tulis tetap milik Anda. Anda memberi kami izin terbatas untuk memproses teks yang Anda kirim lewat fitur AI semata-mata untuk menjalankan fitur tersebut. PDF yang Anda unggah ke Pustaka diproses di browser Anda; pastikan Anda berhak memakainya untuk keperluan studi atau riset.</p>,
          },
          {
            id: "ketersediaan",
            title: "Ketersediaan dan penyimpanan",
            body: <p>Saat ini naskah dan PDF tersimpan di browser perangkat Anda. Kami tidak bertanggung jawab atas kehilangan data akibat penghapusan data browser, kerusakan perangkat, atau pergantian perangkat. Unduh salinan Word atau PDF secara berkala.</p>,
          },
          {
            id: "tanggung-jawab",
            title: "Batas tanggung jawab",
            body: <p>Layanan disediakan sebagaimana adanya. Sejauh diizinkan hukum, kami tidak bertanggung jawab atas nilai, kelulusan, penolakan naskah, atau kerugian lain yang timbul dari penggunaan layanan, termasuk dari kesalahan keluaran AI atau data rujukan pihak ketiga.</p>,
          },
          {
            id: "berbayar",
            title: "Paket berbayar",
            body: <p>Paket Pro belum tersedia. Ketentuan pembayaran, perpanjangan, dan pembatalan akan dicantumkan di sini sebelum paket berbayar dibuka.</p>,
          },
          {
            id: "hukum",
            title: "Hukum yang berlaku",
            body: <p>Syarat ini diatur oleh hukum Republik Indonesia. Kami dapat memperbarui syarat ini; tanggal di bagian atas menunjukkan versi terakhir. Dengan tetap memakai layanan setelah perubahan, Anda dianggap menyetujui syarat yang baru.</p>,
          },
        ]}
      />
    </PageShell>
  );
}
