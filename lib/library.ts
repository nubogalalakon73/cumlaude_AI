"use client";

/** Pustaka PDF pengguna: teks dibaca di browser dengan pdf.js dan disimpan di IndexedDB perangkat. */

export interface LibraryItem {
  id: string;
  fileName: string;
  title: string;
  /** Penulis dipisah titik koma, mis. "Wijaya, B.; Lestari, D." */
  authors: string;
  year: number | null;
  /** Teks per halaman, indeks 0 = halaman 1 */
  pages: string[];
  addedAt: number;
}

const DB = "cumlaude";
const STORE = "library";
/** Berkas PDF asli (Blob), dipisah dari teks supaya daftar pustaka tetap ringan dimuat. */
const FILES = "files";

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 2);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE, { keyPath: "id" });
      if (!req.result.objectStoreNames.contains(FILES)) req.result.createObjectStore(FILES);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>, store = STORE): Promise<T> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const t = db.transaction(store, mode);
    const req = fn(t.objectStore(store));
    t.oncomplete = () => resolve(req.result);
    t.onerror = () => reject(t.error);
  });
}

export async function listLibrary(): Promise<LibraryItem[]> {
  const all = await tx<LibraryItem[]>("readonly", (s) => s.getAll() as IDBRequest<LibraryItem[]>);
  return all.sort((a, b) => b.addedAt - a.addedAt);
}
export const saveItem = (item: LibraryItem) => tx("readwrite", (s) => s.put(item));
export const deleteItem = async (id: string) => {
  await tx("readwrite", (s) => s.delete(id));
  await tx("readwrite", (s) => s.delete(id), FILES).catch(() => {});
};
export const saveFile = (id: string, file: Blob) => tx("readwrite", (s) => s.put(file, id), FILES);
export const getFile = (id: string) => tx<Blob | undefined>("readonly", (s) => s.get(id) as IDBRequest<Blob | undefined>, FILES);

/** Tebak tahun 4 digit yang masuk akal dari teks. */
function guessYear(...texts: (string | undefined)[]): number | null {
  const now = new Date().getFullYear() + 1;
  for (const t of texts) {
    if (!t) continue;
    const m = t.match(/\b(19[5-9]\d|20\d\d)\b/g);
    const y = m?.map(Number).find((n) => n <= now);
    if (y) return y;
  }
  return null;
}

/** PDF datetime "D:20230115..." → 2023 */
function pdfDateYear(d?: string): number | null {
  const m = d?.match(/D:(\d{4})/);
  return m ? Number(m[1]) : null;
}

export async function readPdf(file: File, onProgress?: (page: number, total: number) => void): Promise<LibraryItem> {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  const data = new Uint8Array(await file.arrayBuffer());
  const task = pdfjs.getDocument({ data });
  const doc = await task.promise;
  const pages: string[] = [];
  let bigTitle = "";
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    if (i === 1) {
      // Judul = teks dengan huruf terbesar di halaman pertama (bisa terpecah beberapa baris).
      const runs = content.items.filter((it) => "str" in it && it.str.trim()) as { str: string; transform: number[] }[];
      const size = (it: { transform: number[] }) => Math.abs(it.transform[3]) || Math.abs(it.transform[0]);
      const max = Math.max(0, ...runs.map(size));
      bigTitle = runs
        .filter((it) => size(it) >= max * 0.92)
        .map((it) => it.str.trim())
        .join(" ")
        .replace(/\s+/g, " ")
        .trim();
    }
    const text = content.items
      .map((it) => ("str" in it ? it.str + (it.hasEOL ? "\n" : "") : ""))
      .join("")
      .replace(/[ \t]+/g, " ")
      .replace(/-\n(\p{Ll})/gu, "$1")
      .trim();
    pages.push(text);
    onProgress?.(i, doc.numPages);
  }
  const meta = (await doc.getMetadata().catch(() => null))?.info as Record<string, string> | undefined;
  await task.destroy();

  if (!pages.some((p) => p.length > 20)) {
    throw new Error("PDF ini tidak berisi teks yang bisa dibaca (kemungkinan hasil scan).");
  }
  const firstLine = pages[0].split("\n").map((l) => l.trim()).find((l) => l.length > 12 && l.length < 220);
  const metaTitle = meta?.Title?.trim() ?? "";
  const goodMeta = metaTitle.length > 8 && !/^(untitled|microsoft word|about:blank)/i.test(metaTitle) && !/\.(docx?|pdf)$/i.test(metaTitle);
  const title =
    (goodMeta ? metaTitle : bigTitle.length > 8 && bigTitle.length < 300 ? bigTitle : firstLine) || file.name.replace(/\.pdf$/i, "");
  return {
    id: Math.random().toString(36).slice(2, 10) + Date.now().toString(36),
    fileName: file.name,
    title,
    authors: (meta?.Author ?? "").trim(),
    year: guessYear(pages[0]) ?? pdfDateYear(meta?.CreationDate),
    pages,
    addedAt: Date.now(),
  };
}

/** Ubah item pustaka jadi Work agar bisa disitasi seperti hasil OpenAlex. */
export function itemToWork(it: LibraryItem) {
  return {
    id: `pdf:${it.id}`,
    title: it.title,
    authors: it.authors.split(/;|\s+dan\s+|\s+and\s+|&/).map((a) => a.trim()).filter(Boolean),
    year: it.year,
    venue: null,
    doi: null,
    abstract: null,
  };
}
