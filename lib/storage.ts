import type { CumlaudeDoc } from "./types";

const KEY = "cumlaude.docs.v1";

export function loadDocs(): CumlaudeDoc[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CumlaudeDoc[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveDocs(docs: CumlaudeDoc[]) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(docs));
  } catch {
    // Penyimpanan penuh atau diblokir: abaikan, dokumen tetap di memori.
  }
}

export function newId() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

export function createDoc(): CumlaudeDoc {
  return {
    id: newId(),
    title: "",
    content: null,
    sources: {},
    updatedAt: Date.now(),
  };
}

export function formatRelative(ts: number, now = Date.now()) {
  const diff = Math.max(0, now - ts);
  const m = Math.floor(diff / 60000);
  if (m < 1) return "Baru saja";
  if (m < 60) return `${m} menit lalu`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} jam lalu`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d} hari lalu`;
  return new Date(ts).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
