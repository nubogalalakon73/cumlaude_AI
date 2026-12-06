# Spesifikasi Proyek: Cumlaude AI (Academic Writing Workspace)

## 1. Identitas & Tech Stack
- **Nama Produk:** Cumlaude AI
- **Tagline:** Asisten Penulisan Akademik & Riset Cerdas
- **Framework:** Next.js 15 (App Router), TypeScript, Tailwind CSS.
- **Rich Text Editor:** Tiptap (`@tiptap/react`, `@tiptap/starter-kit`, `@tiptap/extension-placeholder`).
- **Ikon:** Lucide React (`lucide-react`).
- **Penyimpanan Data:** `localStorage` (tahap awal, siap di-upgrade ke database).
- **Integrasi API:**
  - AI Autocomplete, Paraphrase & Chat: `/api/ai` (Anthropic Claude SDK).
  - Pencarian Sitasi Jurnal Ilmiah: OpenAlex API publik (`https://openalex.org` — gratis, tanpa API key).

## 2. Tata Letak Antarmuka (3-Column Workspace)
Desain minimalis, bersih, latar putih hangat (`#FAFAFA` sidebar, `#FFFFFF` kanvas utama), tipografi nyaman dibaca.

1. **Left Sidebar (Manajemen Dokumen — 260px, dapat ditutup/buka):** logo & nama **Cumlaude AI**, tombol `+ Dokumen Baru`, daftar dokumen (judul & waktu terakhir diubah) dengan tombol hapus.
2. **Center Canvas (Editor — fleksibel, max-width 760px):** input judul besar (`H1`, tanpa garis tepi); kanvas Tiptap; **Floating Selection Toolbar** saat teks diblok: *Bold, Italic, Heading, Parafrase (AI), Perluas Argumen (AI), Sisipkan Sitasi*; **Bottom Status Bar:** jumlah kata dan sakelar `AI Autocomplete: ON/OFF`.
3. **Right Panel (Asisten Riset & Sitasi — 340px, 2 Tab):**
   - **Sitasi Jurnal (OpenAlex):** pencarian artikel; kartu hasil (judul, penulis utama, tahun, abstrak singkat); tombol `Sisipkan Sitasi` menambahkan sitasi in-text seperti `(Wijaya, 2024)` di posisi kursor dan otomatis menyusun daftar pustaka di bawah dokumen.
   - **Diskusi AI (Cumlaude Chat):** obrolan yang membaca konteks dokumen aktif.

## 3. Fitur Inti: Ghost-Text Autocomplete
- **Pemicu:** berhenti mengetik `1.2 detik` di akhir paragraf saat Autocomplete aktif.
- **Visual:** panggil `/api/ai` dengan 500 karakter terakhir; tampilkan lanjutan 15–25 kata berwarna `#9CA3AF` setelah kursor.
- **Keyboard:** `Tab` menerima; `Escape` atau lanjut mengetik membatalkan.

## 4. Aturan Kualitas & Keamanan
- Seluruh panggilan LLM wajib lewat Route Handler (`/api/ai`).
- Copywriting, label, dan system prompt memakai identitas **Cumlaude AI** secara orisinal.
