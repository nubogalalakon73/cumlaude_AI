import type { JSONContent } from "@tiptap/react";

export interface OutlineItem {
  level: 2 | 3;
  text: string;
}

/** Baca keluaran AI ("# BAB ..." / "## 1.1 ...") jadi daftar judul. Baris lain diabaikan. */
export function parseOutline(raw: string): OutlineItem[] {
  const items: OutlineItem[] = [];
  for (const line of raw.split("\n")) {
    const m = /^\s*(#{1,3})\s+(.+?)\s*$/.exec(line);
    if (!m) continue;
    const text = m[2].replace(/\*\*/g, "").trim();
    if (!text) continue;
    items.push({ level: m[1].length === 1 ? 2 : 3, text });
  }
  return items;
}

/** Ubah kerangka jadi isi editor: judul bab (h2), subbab (h3), dan paragraf kosong untuk mulai menulis. */
export function outlineToDoc(items: OutlineItem[]): JSONContent {
  const content: JSONContent[] = [];
  items.forEach((it, i) => {
    content.push({ type: "heading", attrs: { level: it.level }, content: [{ type: "text", text: it.text }] });
    const next = items[i + 1];
    if (it.level === 3 || !next || next.level === 2) content.push({ type: "paragraph" });
  });
  return { type: "doc", content };
}
