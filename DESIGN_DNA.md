# DESIGN DNA — Portal Akademik → Cumlaude AI

Referensi: `https://itb.ac.id/` (diakses 6 Desember 2026).
Yang diambil: **aturan visual dan arsitektur antarmuka**. Yang *tidak* diambil: logo, nama, foto, berita, atau warna merek ITB.

---

## 0. Metode dan batasan (baca dulu)

| Sumber | Status |
|---|---|
| Urutan bagian, anatomi komponen, pola label dan tanggal | **Terbaca langsung** dari markup halaman |
| Nilai CSS mentah (hex, px, font-family) | **Tidak terbaca.** Jaringan lingkungan kerja ini memblokir `itb.ac.id`, dan ekstensi Chrome belum tersambung, jadi Playwright tidak bisa membuka halaman |
| Token angka di bawah | **Adaptasi** dari pola yang terbaca, diisi dengan palet resmi Cumlaude |

Setiap token diberi tanda: **[T]** terbaca dari situs, **[A]** adaptasi untuk Cumlaude.
Kalau ingin angka persis, jalankan skrip di §8 pada konsol browser di itb.ac.id, lalu tempel hasilnya. Tabel token tinggal diganti.

---

## 1. Token warna dan suasana visual

Suasana portal kampus: **biru institusi sebagai otoritas, putih luas sebagai ruang baca, garis tipis sebagai penata.** Warna tidak dipakai untuk dekorasi, hanya untuk menunjukkan peran.

| Peran | Pola di portal [T] | Token Cumlaude [A] | Hex |
|---|---|---|---|
| Biru institusi (otoritas) | Bilah utilitas, link aktif, judul bagian | `--color-primary` | `#1162AC` |
| Biru gelap (hover, tekan) | Hover tombol/nav | `--color-primary-dark` | `#0D4F8B` |
| Biru sekunder (aksen tenang) | Label kategori, nomor bab | `--color-highlight` | `#819DBB` |
| Abu biru (garis, pemisah) | Border kartu, divider antar-item daftar | `--color-secondary` | `#C4CFDB` |
| Latar halaman | Putih | `--color-paper` | `#FCFCFD` |
| Latar blok selang-seling | Abu sangat muda di antara blok | `--color-mist` | `#F3F6F9` |
| Latar sorot (hover kartu) | Tint biru tipis | `--color-accent-soft` | `#E7EFF7` |
| Teks utama | Hampir hitam | `--color-ink` | `#07090A` |
| Footer | Blok gelap penuh | `--color-ink` | `#07090A` |

**Hierarki kontras teks [A]** (semua lolos WCAG AA di atas `#FCFCFD`):

| Tingkat | Pakai untuk | Warna |
|---|---|---|
| 1 | Judul, isi utama | `ink #07090A` |
| 2 | Paragraf pendukung, subjudul | `slate-600 #475569` |
| 3 | Tanggal, meta, keterangan | `slate-500 #64748B` |
| Link | Judul bagian berlink, "Selengkapnya" | `primary #1162AC` |

> Catatan aksen emas: portal kampus Indonesia sering memakai emas/kuning akademik. Itu **tidak** dimasukkan, karena palet resmi Cumlaude tidak punya emas. Peran "aksen akademik" dipegang `highlight #819DBB`.

---

## 2. Sistem tipografi dan hierarki bacaan

Pola [T]: judul bagian pendek dan tegas ("Berita Utama", "Agenda Kegiatan"), sering disertai **subjudul kecil** ("Kabar Terkini"), lalu judul item sebagai H3. Item unggulan memakai H3, item pendamping H4.

Pasangan font [A]:

| Peran | Font | Alasan |
|---|---|---|
| Heading | **Cambria** (fallback Caladea, Georgia) | Serif berwibawa, keputusan Didi |
| Body, UI, label | **Source Sans 3** | Sans humanis, jernih di ukuran kecil |

Skala [A] (rasio ±1,25, mengikuti Elements of Typographic Style):

| Elemen | Ukuran | Weight | Line-height | Font |
|---|---|---|---|---|
| H1 hero | 58px (HP 42px) | 700 | 1.08 | Cambria |
| H2 judul bagian | 42px (HP 34px) | 700 | 1.15 | Cambria |
| Subjudul bagian | 18px | 400 | 1.6 | Source Sans |
| H3 item unggulan | 28–34px | 700 | 1.2 | Cambria |
| H4 item pendamping | 20–22px | 700 | 1.3 | Cambria |
| Paragraf | 16–17px | 400 | 1.65 | Source Sans |
| Label kategori | 13px | 600 | 1.4 | Source Sans, **sentence case**, warna `highlight`/`primary` |
| Tanggal / meta | 14px | 400 | 1.4 | Source Sans, `slate-500` |
| Tile tanggal (angka) | 30px | 700 | 1 | Cambria |

Aturan tanggal [T]: portal memakai format panjang Indonesia ("4 Desember 2026") untuk berita, dan tile pendek angka-dua-digit + bulan ("07 Dec") untuk agenda. Cumlaude: format panjang untuk teks, tile pendek untuk linimasa, bulan **berbahasa Indonesia**.

Label kategori di portal ditulis kapital ("AGENDA REKTOR"). Di Cumlaude **tidak**: kapital penuh membuat halaman terasa seperti template. Label tetap kecil dan berwarna, tapi sentence case.

---

## 3. Anatomi grid, spasi, dan komponen

| Token | Nilai [A] | Catatan |
|---|---|---|
| Kontainer | `max-width: 72rem` (1152px), padding sisi 20px / 32px | Satu lebar untuk semua bagian, tepi kiri selalu sejajar |
| Jarak antar-bagian | 96px (`py-24`), blok ringan 48–80px | Bagian berat diselingi blok `mist` |
| Gap grid | 40–48px kolom, 1px untuk grid bergaris | |
| Radius | **6px** (`rounded-md`) untuk kartu dan tombol; pil/lingkaran hanya untuk penanda angka | Tajam-tapi-sopan, bukan gelembung |
| Bayangan | **Hampir tidak ada.** Struktur dibangun dengan border 1px `secondary`. Bayangan hanya di menu melayang | Ciri portal institusi: datar, rapi |
| Divider daftar | `border-b 1px secondary` per item | Daftar berita/agenda disusun sebagai baris, bukan kartu |

**Komponen [T → A]:**

- **Bilah utilitas**: tinggi 36px, latar biru institusi, teks 13px putih 90%. Isi: tautan audiens/bantuan di kiri-kanan.
- **Navbar**: 72px, putih, logo + motto di kiri, 4–7 menu tegas di tengah, satu tombol utama di kanan.
- **Mega-menu**: panel lebar di bawah menu, berisi beberapa kolom daftar tautan dengan judul kolom. Muncul saat hover **dan** fokus keyboard.
- **Tombol utama**: blok biru, radius 6px, teks 16px semibold, hover ke biru gelap. Tombol sekunder: garis 1px.
- **Link "Selengkapnya"**: di kanan judul bagian, warna biru, tanpa panah dekoratif.
- **Kartu tautan cepat ("Jelajah")**: label tebal biru + satu baris keterangan, grid bergaris 1px.
- **Item agenda**: tile tanggal di kiri (angka besar + bulan kecil), judul + tempat di kanan, divider bawah.
- **Strip kepatuhan**: deretan lencana bergaris di atas footer (di portal: JDIH, PPID, Zona Integritas). Di Cumlaude: komitmen integritas akademik.
- **Footer**: blok gelap, kolom tautan berjudul, baris hak cipta terpisah garis tipis.

---

## 4. Ritme tata letak

Urutan portal [T]:

```
┌ bilah utilitas (biru, tipis) ───────────────────────┐
├ navbar putih + mega-menu ───────────────────────────┤
├ banner/hero lebar ──────────────────────────────────┤
├ Jelajah: 3–4 tautan cepat ──────────────────────────┤
├ Berita Utama: grid ─────────────────────────────────┤
├ Berita Terbaru: daftar bertanggal + "Selengkapnya" ─┤
├ Rektor Menyapa: 1 unggulan besar + 2 kecil ─────────┤
├ Agenda Kegiatan: tile tanggal + tempat ─────────────┤
├ Video: 1 unggulan (H3) + daftar (H4) ───────────────┤
├ strip lencana kepatuhan ────────────────────────────┤
└ footer gelap: alamat + kolom tautan ────────────────┘
```

Prinsip ritme:
1. **Selang-seling latar**: putih → mist → putih. Mata tahu kapan bab berganti.
2. **Unggulan + pendamping**: satu item besar, dua-tiga item kecil. Asimetri yang tertib.
3. **Kepala bagian seragam**: judul + subjudul di kiri, "Selengkapnya" di kanan, satu garis dasar.
4. **Baris, bukan kartu**: daftar bertanggal disusun sebagai baris bergaris, bukan tumpukan kartu berbayang.

---

## 5. Pemetaan ke Cumlaude AI

| Pola portal | Jadi apa di Cumlaude |
|---|---|
| Bilah utilitas | Bilah biru: "Bantuan", "Privasi naskah", "Masuk ruang kerja" |
| Mega-menu | Menu "Fitur" membuka panel Bab I–IV + "Sumber dan integritas" |
| Banner | Hero sampul skripsi dengan stempel Cum Laude (tetap jadi elemen paling berani) |
| Jelajah ITB | Jelajah Cumlaude: 4 tautan cepat |
| Berita Utama / Rektor Menyapa | "Untuk siapa": 1 persona unggulan besar + 2 pendamping |
| Agenda Kegiatan | **Agenda menulis skripsi**: tile minggu ke-n + tahap + fitur yang membantu |
| Video unggulan | Mockup ruang kerja utuh |
| Strip kepatuhan | **Komitmen integritas**: lencana OpenAlex, APA 7, naskah di perangkat, tanpa rujukan karangan |
| Footer alamat | Footer gelap dengan kolom Produk / Pelajari / Integritas |

---

## 6. Yang sengaja tidak ditiru

- Carousel banner berganti otomatis (gerak tanpa diminta, buruk untuk aksesibilitas).
- Label kapital penuh.
- Konten berulang (di portal, berita utama terduplikasi untuk carousel).

---

## 7. Daftar periksa penerapan

- [ ] Semua warna lewat token `@theme`, tidak ada hex lepas di komponen
- [ ] Kepala bagian memakai komponen `SectionHead` dengan opsi link kanan
- [ ] Mega-menu bisa dibuka dengan keyboard (`focus-within`) dan ditutup dengan keluar fokus
- [ ] Tidak ada `box-shadow` kecuali panel melayang
- [ ] Kontras AA lolos di tes Playwright

---

## 8. Skrip ekstraksi token (opsional, untuk angka persis)

Buka `https://itb.ac.id/`, tekan F12 → Console, tempel:

```js
(() => {
  const pick = (sel) => { const el = document.querySelector(sel); if (!el) return null;
    const s = getComputedStyle(el);
    return { sel, font: s.fontFamily, size: s.fontSize, weight: s.fontWeight, lh: s.lineHeight,
      color: s.color, bg: s.backgroundColor, radius: s.borderRadius, shadow: s.boxShadow, maxW: s.maxWidth }; };
  const colors = {};
  document.querySelectorAll("body *").forEach((el) => { const s = getComputedStyle(el);
    [s.color, s.backgroundColor, s.borderTopColor].forEach((c) => { if (c && !c.includes("0, 0, 0, 0")) colors[c] = (colors[c] || 0) + 1; }); });
  return JSON.stringify({
    els: ["body", "header", "nav", "nav a", "h1", "h2", "h3", "h4", "p", "time", ".container", "button", "footer"].map(pick).filter(Boolean),
    topColors: Object.entries(colors).sort((a, b) => b[1] - a[1]).slice(0, 15),
  }, null, 2);
})();
```
