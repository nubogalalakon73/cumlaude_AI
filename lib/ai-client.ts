import type { AiMode, ChatMessage } from "./types";
import { loadProfile, studyContext } from "./profile";

interface AiRequest {
  mode: AiMode;
  text?: string;
  context?: string;
  messages?: ChatMessage[];
  sources?: string;
  action?: import("./types").EditAction;
  instruction?: string;
  profile?: string;
}

/** Panggil /api/ai dan teruskan potongan teks satu per satu lewat onChunk. Mengembalikan teks penuh. */
export async function callAi(
  body: AiRequest,
  opts: { signal?: AbortSignal; onChunk?: (full: string) => void } = {},
): Promise<string> {
  const res = await fetch("/api/ai", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    // Konteks studi (jenjang, prodi, kampus) ikut agar saran sesuai tingkatannya. Autocomplete tidak perlu.
    body: JSON.stringify(body.mode === "complete" ? body : { ...body, profile: studyContext(loadProfile()) || undefined }),
    signal: opts.signal,
  });
  if (!res.ok || !res.body) {
    let message = `Permintaan AI gagal (${res.status}).`;
    try {
      const j = (await res.json()) as { error?: string };
      if (j.error) message = j.error;
    } catch {}
    throw new Error(message);
  }
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let full = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    full += decoder.decode(value, { stream: true });
    opts.onChunk?.(full);
  }
  full += decoder.decode();
  return full;
}
