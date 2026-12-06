import Anthropic from "@anthropic-ai/sdk";
import type { AiMode, ChatMessage } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MODEL = process.env.CUMLAUDE_MODEL || "claude-opus-5-5";

const IDENTITY =
  "Anda adalah Cumlaude AI, asisten penulisan akademik yang membantu mahasiswa dan peneliti menulis dengan jernih, runtut, dan jujur secara ilmiah. " +
  "Ikuti bahasa yang dipakai penulis (Indonesia atau Inggris). Jangan pernah mengarang data, kutipan, atau referensi.";

const PROMPTS: Record<Exclude<AiMode, "chat" | "outline">, string> = {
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

const OUTLINE_PROMPT =
  IDENTITY +
  "\n\nTugas: susun kerangka naskah akademik berdasarkan topik dan jenis naskah dari penulis. " +
  "Ikuti struktur yang lazim di perguruan tinggi Indonesia untuk jenis naskah itu (misalnya skripsi: BAB I Pendahuluan sampai BAB V Penutup). " +
  "Format keluaran WAJIB, satu entri per baris, tanpa teks lain:\n" +
  "# Judul bab (contoh: # BAB I PENDAHULUAN)\n" +
  "## Judul subbab bernomor (contoh: ## 1.1 Latar Belakang)\n" +
  "Sesuaikan judul subbab dengan topik, tetapi jangan menulis isi paragraf, data, atau referensi. Maksimal 6 bab dan 6 subbab per bab.";

const CHAT_PROMPT =
  IDENTITY +
  "\n\nAnda sedang berdiskusi dengan penulis tentang naskah yang sedang mereka kerjakan. Bantu menyusun kerangka, memperbaiki alur argumen, merangkum, atau memberi masukan yang spesifik pada naskah. " +
  "Jawab ringkas dan praktis. Gunakan daftar bernomor atau poin bila membantu.";

interface Body {
  mode?: AiMode;
  text?: string;
  context?: string;
  messages?: ChatMessage[];
}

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
  if (!mode || !["complete", "paraphrase", "expand", "chat", "outline"].includes(mode)) {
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
    system =
      CHAT_PROMPT +
      (doc.trim()
        ? `\n\nNaskah aktif penulis:\n<naskah>\n${doc}\n</naskah>`
        : "\n\nPenulis belum menulis apa pun di naskah aktif.");
    messages = history.map((m) => ({ role: m.role, content: m.content }));
    maxTokens = 8000;
  } else if (mode === "outline") {
    const topic = (body.text ?? "").trim().slice(0, 500);
    if (!topic) return jsonError(400, "Topik naskah kosong.");
    const kind = (body.context ?? "Skripsi").slice(0, 60);
    system = OUTLINE_PROMPT;
    messages = [{ role: "user", content: `Jenis naskah: ${kind}\nTopik: <topik>${topic}</topik>` }];
    maxTokens = 2048;
    effort = "low";
  } else {
    const text = (body.text ?? "").trim();
    if (!text) return jsonError(400, "Teks kosong.");
    system = PROMPTS[mode];
    if (mode === "complete") {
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
