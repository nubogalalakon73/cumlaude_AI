import type { LibraryItem } from "./library";

/** Pencarian potongan teks sederhana di pustaka (BM25 ringan), berjalan di browser. */

const STOP = new Set(
  "yang dan di ke dari untuk dengan pada dalam ini itu atau juga tidak adalah sebagai oleh akan dapat telah karena bahwa lebih para serta sehingga namun tersebut the of and to in a is for on that with as are by be this from an or at it was were which their these its can has have not".split(" "),
);

const tokens = (t: string) => (t.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) ?? []).filter((w) => !STOP.has(w));

export interface Chunk {
  itemId: string;
  page: number;
  text: string;
}

export function chunkItem(it: LibraryItem, size = 900): Chunk[] {
  const out: Chunk[] = [];
  it.pages.forEach((p, i) => {
    const clean = p.replace(/\s+/g, " ").trim();
    for (let s = 0; s < clean.length; s += size - 150) {
      const text = clean.slice(s, s + size);
      if (text.length > 80) out.push({ itemId: it.id, page: i + 1, text });
      if (s + size >= clean.length) break;
    }
  });
  return out;
}

export function searchChunks(items: LibraryItem[], query: string, k = 6): Chunk[] {
  const q = [...new Set(tokens(query))];
  if (q.length === 0) return [];
  const chunks = items.flatMap((it) => chunkItem(it));
  const toks = chunks.map((c) => tokens(c.text));
  const N = chunks.length;
  const avg = toks.reduce((a, t) => a + t.length, 0) / Math.max(1, N);
  const df = new Map<string, number>();
  for (const t of toks) for (const w of new Set(t)) df.set(w, (df.get(w) ?? 0) + 1);
  const scored = chunks.map((c, i) => {
    const tf = new Map<string, number>();
    for (const w of toks[i]) tf.set(w, (tf.get(w) ?? 0) + 1);
    let score = 0;
    for (const w of q) {
      const f = tf.get(w);
      if (!f) continue;
      const idf = Math.log(1 + (N - (df.get(w) ?? 0) + 0.5) / ((df.get(w) ?? 0) + 0.5));
      score += (idf * f * 2.2) / (f + 1.2 * (0.25 + 0.75 * (toks[i].length / avg)));
    }
    return { c, score };
  });
  return scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, k)
    .map((s) => s.c);
}

/** Bentuk blok sumber untuk prompt: [S1] Penulis (Tahun), "Judul", hlm. 3: teks */
export function formatSources(items: LibraryItem[], chunks: Chunk[], maxChars = 9000): string {
  const byId = new Map(items.map((it) => [it.id, it]));
  const label = new Map<string, string>();
  let out = "";
  for (const c of chunks) {
    const it = byId.get(c.itemId);
    if (!it) continue;
    if (!label.has(it.id)) label.set(it.id, `S${label.size + 1}`);
    const who = it.authors.split(/;|,/)[0]?.trim() || it.title.slice(0, 40);
    const piece = `[${label.get(it.id)}] ${who} (${it.year ?? "t.t."}), "${it.title}", hlm. ${c.page}:\n${c.text}\n\n`;
    if (out.length + piece.length > maxChars) break;
    out += piece;
  }
  return out.trim();
}
