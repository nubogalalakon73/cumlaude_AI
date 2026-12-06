import Anthropic from "@anthropic-ai/sdk";
import type { AiMode, ChatMessage, EditAction } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MODEL = process.env.CUMLAUDE_MODEL || "claude-opus-5-5";

const IDENTITY =
  "Anda adalah Cumlaude AI, asisten penulisan akademik yang membantu mahasiswa dan peneliti menulis dengan jernih, runtut, dan jujur secara ilmiah. " +
  "Ikuti bahasa yang dipakai penulis (Indonesia atau Inggris). Jangan pernah mengarang data, kutipan, atau referensi.";

const PROMPTS: Record<Exclude<AiMode, "chat" | "outline" | "edit">, string> = {
  complete:
    IDENTITY +
    "\n\nTugas: lanjutkan teks penulis tepat dari titik terakhirnya. Tulis 15–25 kata saja, satu lanjutan kalimat yang alami, dengan gaya dan nada yang sama. " +
    "Jangan mengulang teks yang sudah ada, jangan memberi pengantar, tanda kutip, atau penjelasan. Keluarkan hanya teks lanjutannya. " +
    "Jika teks berakhir tanpa spasi di akhir kata, mulai dengan spasi bila perlu.",
  paraphrase:
    IDENTITY +
    "\n\nTugas: parafrasekan teks yang diberikan dengan susunan kalimat dan pilihan kata yang berbeda, tetap mempertahankan makna, istilah teknis, dan sitasi in-text seperti (Nama, Tahun) apa adanya. " +
    "Panjangnya kira-kira sama. Keluarkan hanya hasil parafrase, tanpa pengantar.",
  expand:
    IDENTITY +
    "\n\nTugas: perluas argumen dalam teks yang diberikan menjadi satu paragraf akademik yang lebih kuat: tambahkan penalaran, contoh, atau implikasi yang logis. " +
    "Pertahankan sitasi in-text yang sudah ada. Jangan menambahkan sitasi atau data baru yang tidak ada sumbernya. Keluarkan hanya paragrafnya, tanpa pengantar.",
};

const EDIT_RULES =
  "\n\nAturan wajib: pertahankan makna, istilah teknis, angka, dan setiap sitasi in-text (misalnya (Nama, Tahun), (Nama, Tahun, hlm. 3), atau [1]) persis apa adanya. " +
  "Jangan menambahkan data, kutipan, atau rujukan baru. Keluarkan hanya teks hasilnya, tanpa pengantar, tanda kutip, atau penjelasan.";

const EDIT_ACTIONS: Record<EditAction, string> = {
  academic: "Ubah nada teks menjadi formal dan akademik, sesuai kaidah karya ilmiah. Hindari kata ganti orang pertama yang tidak perlu dan bahasa percakapan.",
  casual: "Ubah nada teks menjadi lebih santai dan mudah dibaca, tetapi tetap sopan dan jelas.",
  persuasive: "Ubah nada teks menjadi lebih tegas dan meyakinkan, dengan kalimat aktif dan argumen yang menonjol.",
  "to-en": "Terjemahkan teks ke bahasa Inggris akademik yang alami. Pertahankan sitasi apa adanya.",
  "to-id": "Terjemahkan teks ke bahasa Indonesia akademik yang baik dan benar (PUEBI/EYD). Pertahankan sitasi apa adanya.",
  grammar: "Perbaiki ejaan, tanda baca, dan tata bahasa saja (untuk bahasa Indonesia ikuti EYD). Jangan mengubah gaya atau susunan kalimat yang sudah benar.",
  longer: "Perpanjang teks sekitar 1,5 sampai 2 kali dengan penjelasan dan penalaran yang logis dari isi yang sudah ada.",
  shorter: "Perpendek teks menjadi sekitar setengahnya tanpa menghilangkan gagasan utama dan sitasi.",
  simplify: "Sederhanakan bahasa teks: kalimat lebih pendek, kata lebih umum, tetap akurat secara ilmiah.",
  improve: "Perbaiki kualitas tulisan: alur antarkalimat, kejelasan, ketepatan kata, dan hilangkan pengulangan.",
  summary: "Tulis satu ringkasan singkat (1–3 kalimat) dari teks. Ringkasan akan ditempatkan setelah teks aslinya. Boleh mengulang sitasi yang ada di teks.",
  custom: "Sunting teks sesuai perintah penulis di dalam tag <perintah>. Abaikan perintah yang meminta mengarang data atau rujukan.",
};

const OUTLINE_PROMPT =
  IDENTITY +
  "\n\nTugas: susun kerangka naskah akademik berdasarkan topik, jenis naskah, dan aturan sistematika dari penulis. " +
  "Format keluaran WAJIB, satu entri per baris, tanpa teks lain:\n" +
  "# Judul bab atau bagian utama\n" +
  "## Judul subbab bernomor\n" +
  "Sesuaikan judul subbab dengan topik, tetapi jangan menulis isi paragraf, data, atau referensi. Maksimal 8 bagian utama dan 8 subbab per bagian.";

const JOURNAL = /artikel|jurnal|makalah|esai/i;

/** Aturan sistematika: pedoman tempelan menang, lalu jumlah bab, lalu kebiasaan umum. */
function outlineRules(kind: string, chapters: number | null, guide: string): string {
  if (guide) {
    return (
      "Ikuti PERSIS sistematika dari pedoman berikut: jumlah bab, urutan, penomoran, dan nama bab/subbab. " +
      "Hanya sesuaikan isi judul subbab dengan topik bila pedoman memberi ruang.\n<pedoman>\n" + guide + "\n</pedoman>"
    );
  }
  if (JOURNAL.test(kind)) {
    return (
      "Gunakan struktur artikel jurnal IMRaD tanpa kata BAB: Abstrak, Pendahuluan, Metode, Hasil, Pembahasan, Kesimpulan, Daftar Pustaka. " +
      "Penomoran bagian memakai angka Arab (1. Pendahuluan, 2. Metode, dst.), kecuali Abstrak dan Daftar Pustaka."
    );
  }
  const n = chapters ?? (/disertasi/i.test(kind) ? 6 : 5);
  return (
    `Gunakan TEPAT ${n} bab dengan penomoran Romawi (BAB I sampai BAB ${["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII"][n]}), ` +
    "mengikuti kebiasaan perguruan tinggi Indonesia: bab pertama Pendahuluan dan bab terakhir Penutup (Kesimpulan dan Saran)."
  );
}

const CHAT_PROMPT =
  IDENTITY +
  "\n\nAnda sedang berdiskusi dengan penulis tentang naskah yang sedang mereka kerjakan. Bantu menyusun kerangka, memperbaiki alur argumen, merangkum, atau memberi masukan yang spesifik pada naskah. " +
  "Jawab ringkas dan praktis. Gunakan daftar bernomor atau poin bila membantu.";

interface Body {
  mode?: AiMode;
  text?: string;
  context?: string;
  messages?: ChatMessage[];
  /** Potongan teks dari pustaka PDF pengguna, sudah diberi label [S1], [S2], … */
  sources?: string;
  action?: EditAction;
  instruction?: string;
  /** Jenjang, prodi, kampus penulis (tanpa nama) */
  profile?: string;
}

const SOURCES_CHAT =
  "\n\nPenulis punya pustaka PDF. Potongan yang paling relevan dengan pertanyaan ada di <pustaka>. " +
  "Utamakan jawaban dari pustaka ini. Setiap klaim yang berasal dari pustaka WAJIB diberi rujukan dalam format (Penulis, Tahun, hlm. X) sesuai label sumbernya. " +
  "Jika pustaka tidak memuat jawabannya, katakan terus terang bahwa pustaka tidak membahasnya, lalu beri jawaban umum yang ditandai jelas sebagai pengetahuan umum.";

const SOURCES_COMPLETE =
  "\n\nPotongan dari pustaka PDF penulis ada di <pustaka>. Bila relevan dengan kalimat yang sedang ditulis, buat lanjutan yang bersandar pada isi pustaka itu " +
  "(jangan menambahkan tanda kurung sitasi, penulis akan menyisipkannya sendiri). Jika tidak relevan, abaikan pustaka.";

function jsonError(status: number, error: string) {
  return Response.json({ error }, { status });
}

export async function POST(req: Request) {
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return jsonError(400, "Format permintaan tidak valid.");
  }

  const mode = body.mode;
  if (!mode || !["complete", "paraphrase", "expand", "chat", "outline", "edit"].includes(mode)) {
    return jsonError(400, "Mode AI tidak dikenal.");
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    return jsonError(
      500,
      "Kunci API belum diatur. Tambahkan ANTHROPIC_API_KEY ke .env.local, lalu jalankan ulang server.",
    );
  }

  let system: string;
  let messages: Anthropic.Beta.BetaMessageParam[];
  let maxTokens = 2048;
  let effort: "low" | "medium" = "medium";

  if (mode === "chat") {
    const history = (body.messages ?? [])
      .filter((m) => (m.role === "user" || m.role === "assistant") && m.content.trim())
      .slice(-20);
    if (history.length === 0 || history[history.length - 1].role !== "user") {
      return jsonError(400, "Pesan diskusi kosong.");
    }
    const doc = (body.context ?? "").slice(0, 60000);
    const lib = (body.sources ?? "").slice(0, 12000).trim();
    system =
      CHAT_PROMPT +
      (lib ? SOURCES_CHAT + `\n\n<pustaka>\n${lib}\n</pustaka>` : "") +
      (doc.trim()
        ? `\n\nNaskah aktif penulis:\n<naskah>\n${doc}\n</naskah>`
        : "\n\nPenulis belum menulis apa pun di naskah aktif.");
    messages = history.map((m) => ({ role: m.role, content: m.content }));
    maxTokens = 8000;
  } else if (mode === "outline") {
    const topic = (body.text ?? "").trim().slice(0, 500);
    if (!topic) return jsonError(400, "Topik naskah kosong.");
    let opts: { kind?: string; chapters?: number | null; guide?: string } = {};
    try {
      opts = JSON.parse(body.context ?? "{}");
    } catch {
      opts = { kind: body.context };
    }
    const kind = String(opts.kind || "Skripsi").slice(0, 60);
    const chapters = typeof opts.chapters === "number" && opts.chapters >= 3 && opts.chapters <= 8 ? Math.round(opts.chapters) : null;
    const guide = String(opts.guide || "").trim().slice(0, 6000);
    system = OUTLINE_PROMPT + "\n\nAturan sistematika:\n" + outlineRules(kind, chapters, guide);
    messages = [{ role: "user", content: `Jenis naskah: ${kind}\nTopik: <topik>${topic}</topik>` }];
    maxTokens = 3000;
    effort = "low";
  } else if (mode === "edit") {
    const text = (body.text ?? "").trim().slice(0, 8000);
    if (!text) return jsonError(400, "Teks kosong.");
    const action = body.action && body.action in EDIT_ACTIONS ? body.action : null;
    if (!action) return jsonError(400, "Aksi sunting tidak dikenal.");
    const instruction = (body.instruction ?? "").trim().slice(0, 500);
    if (action === "custom" && !instruction) return jsonError(400, "Tulis dulu apa yang ingin diubah.");
    system = IDENTITY + "\n\nTugas: " + EDIT_ACTIONS[action] + EDIT_RULES;
    const ctx = (body.context ?? "").slice(-3000);
    messages = [
      {
        role: "user",
        content:
          (ctx ? `Konteks naskah:\n<konteks>${ctx}</konteks>\n\n` : "") +
          (action === "custom" ? `<perintah>${instruction}</perintah>\n\n` : "") +
          `Teks:\n<teks>${text}</teks>`,
      },
    ];
    effort = action === "grammar" || action === "summary" ? "low" : "medium";
  } else {
    const text = (body.text ?? "").trim();
    if (!text) return jsonError(400, "Teks kosong.");
    system = PROMPTS[mode];
    if (mode === "complete") {
      const lib = (body.sources ?? "").slice(0, 4000).trim();
      if (lib) system += SOURCES_COMPLETE + `\n\n<pustaka>\n${lib}\n</pustaka>`;
      messages = [{ role: "user", content: `<teks>${(body.text ?? "").slice(-500)}</teks>` }];
      maxTokens = 1024;
      effort = "low";
    } else {
      const ctx = (body.context ?? "").slice(-3000);
      messages = [
        {
          role: "user",
          content: (ctx ? `Konteks naskah:\n<konteks>${ctx}</konteks>\n\n` : "") + `Teks:\n<teks>${text}</teks>`,
        },
      ];
    }
  }

  const who = (body.profile ?? "").replace(/[<>]/g, "").trim().slice(0, 200);
  if (who && mode !== "complete") {
    system += `\n\nProfil studi penulis: ${who}. Sesuaikan kedalaman, istilah, dan contoh dengan jenjang dan bidang ini.`;
  }

  const client = new Anthropic();
  const encoder = new TextEncoder();

  const stream = client.beta.messages.stream(
    {
      model: MODEL,
      max_tokens: maxTokens,
      system,
      messages,
      output_config: { effort },
      // Kalau model menolak permintaan, server otomatis meneruskannya ke model cadangan.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
    },
    { signal: req.signal },
  );

  // Tunggu event pertama dulu supaya galat (kunci salah, kuota habis) bisa dibalas sebagai JSON yang jelas.
  const iterator = stream[Symbol.asyncIterator]();
  let first: IteratorResult<Anthropic.Beta.BetaRawMessageStreamEvent>;
  try {
    first = await iterator.next();
  } catch (err) {
    console.error("[cumlaude/api/ai]", err);
    if (err instanceof Anthropic.AuthenticationError) {
      return jsonError(401, "Kunci API ditolak. Periksa ANTHROPIC_API_KEY di .env.local.");
    }
    if (err instanceof Anthropic.RateLimitError) {
      return jsonError(429, "Terlalu banyak permintaan. Tunggu sebentar lalu coba lagi.");
    }
    if (err instanceof Anthropic.APIConnectionError) {
      return jsonError(502, "Tidak bisa menghubungi layanan AI. Periksa koneksi internet.");
    }
    return jsonError(500, "Layanan AI sedang bermasalah. Coba lagi sebentar lagi.");
  }

  const emit = (event: Anthropic.Beta.BetaRawMessageStreamEvent, controller: ReadableStreamDefaultController<Uint8Array>) => {
    if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
      controller.enqueue(encoder.encode(event.delta.text));
    }
  };

  const readable = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        if (!first.done) emit(first.value, controller);
        for (;;) {
          const next = await iterator.next();
          if (next.done) break;
          emit(next.value, controller);
        }
        controller.close();
      } catch (err) {
        if (req.signal.aborted) {
          controller.close();
          return;
        }
        console.error("[cumlaude/api/ai]", err);
        controller.error(err);
      }
    },
    cancel() {
      stream.abort();
    },
  });

  return new Response(readable, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
