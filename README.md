# Cumlaude AI

**Asisten Penulisan Akademik & Riset Cerdas.** Ruang kerja menulis tiga kolom dengan autocomplete AI, parafrase, sitasi jurnal dari OpenAlex, dan daftar pustaka APA yang tersusun sendiri.

## Fitur
- **Ghost-text autocomplete.** Berhenti mengetik 1,2 detik di akhir paragraf, lanjutan kalimat muncul samar. `Tab` menerima, `Esc` atau terus mengetik membatalkan.
- **Toolbar saat teks diblok:** Tebal, Miring, Judul bagian, Parafrase (AI), Perluas Argumen (AI), Sisipkan Sitasi.
- **Sitasi Jurnal (OpenAlex).** Cari artikel, sisipkan `(Wijaya, 2024)` di posisi kursor. Daftar pustaka APA tersusun otomatis dan ikut terhapus kalau sitasinya dihapus.
- **Diskusi AI.** Chat yang membaca naskah aktif: kerangka, alur argumen, ringkasan.
- Dokumen tersimpan otomatis di `localStorage`.

## Menjalankan
```bash
npm install
cp .env.example .env.local   # lalu isi ANTHROPIC_API_KEY
npm run dev                  # http://localhost:3000
```
Rute: `/` landing page, `/workspace` ruang kerja editor. Semua panggilan AI lewat `app/api/ai/route.ts` (model default `claude-opus-5-5`, dengan cadangan otomatis di sisi server kalau permintaan ditolak). Untuk autocomplete yang lebih gesit, isi `CUMLAUDE_MODEL=claude-haiku-5-5` di `.env.local`.

## Uji end-to-end
Tes Playwright memalsukan balasan AI dan OpenAlex, jadi tidak butuh kunci API.
```bash
npm i -D playwright && npx playwright install chromium
npm run build && npm start &
BASE_URL=http://localhost:3000 npm run test:e2e
```

## Struktur
```
app/api/ai/route.ts      Route handler Claude (autocomplete, parafrase, perluas, chat)
components/Workspace.tsx Tata letak tiga kolom, editor, autocomplete, sitasi
components/*             Sidebar, toolbar, panel sitasi, panel diskusi, daftar pustaka
lib/ghost-text.ts        Ekstensi Tiptap untuk ghost-text
lib/citation-mark.ts     Tanda sitasi in-text
lib/citation.ts          Format APA + klien OpenAlex
lib/storage.ts           Penyimpanan localStorage
SPEC.md                  Spesifikasi produk
```
