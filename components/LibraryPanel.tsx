"use client";

import { useRef, useState } from "react";
import { BookOpen, Check, FileText, Loader2, Pencil, Plus, Trash2, Upload } from "lucide-react";
import { deleteItem, itemToWork, readPdf, saveFile, saveItem, type LibraryItem } from "@/lib/library";
import type { Work } from "@/lib/types";

interface Props {
  items: LibraryItem[];
  setItems: (updater: (prev: LibraryItem[]) => LibraryItem[]) => void;
  onInsert: (work: Work) => void;
  onOpen: (itemId: string) => void;
  citedIds: string[];
}

/** Pustaka PDF: unggah, baca teks di browser, sitasi dengan penulis + tahun yang bisa diedit. */
export function LibraryPanel({ items, setItems, onInsert, onOpen, citedIds }: Props) {
  const [progress, setProgress] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [drag, setDrag] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = async (files: FileList | File[]) => {
    setError(null);
    for (const file of Array.from(files)) {
      if (file.type !== "application/pdf" && !/\.pdf$/i.test(file.name)) {
        setError(`${file.name} bukan PDF.`);
        continue;
      }
      if (file.size > 40 * 1024 * 1024) {
        setError(`${file.name} lebih dari 40 MB.`);
        continue;
      }
      try {
        setProgress(`Membaca ${file.name}…`);
        const item = await readPdf(file, (p, t) => setProgress(`Membaca ${file.name} · hlm. ${p}/${t}`));
        await saveItem(item);
        await saveFile(item.id, file).catch(() => {});
        setItems((prev) => [item, ...prev]);
        setEditing(item.id);
      } catch (e) {
        setError(`${file.name}: ${(e as Error).message || "gagal dibaca."}`);
      }
    }
    setProgress(null);
  };

  const update = (id: string, patch: Partial<LibraryItem>) => {
    const cur = items.find((it) => it.id === id);
    if (!cur) return;
    const next = { ...cur, ...patch };
    setItems((prev) => prev.map((it) => (it.id === id ? next : it)));
    void saveItem(next);
  };

  const remove = async (id: string) => {
    await deleteItem(id);
    setItems((prev) => prev.filter((it) => it.id !== id));
  };

  return (
    <div className="flex h-full flex-col" data-testid="library-panel">
      <div className="p-3">
        <button
          type="button"
          data-testid="library-drop"
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDrag(true);
          }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDrag(false);
            void addFiles(e.dataTransfer.files);
          }}
          className={`flex w-full flex-col items-center gap-1.5 rounded-xl border-2 border-dashed px-4 py-5 text-center transition ${
            drag ? "border-primary bg-accent-soft" : "border-secondary bg-white hover:border-primary hover:bg-accent-soft/50"
          }`}
        >
          {progress ? <Loader2 size={20} className="animate-spin text-primary" /> : <Upload size={20} className="text-primary" />}
          <span className="text-[13px] font-semibold text-ink">{progress ?? "Unggah PDF jurnal atau buku"}</span>
          {!progress && <span className="text-[11.5px] text-slate-500">Seret ke sini atau klik. Dibaca di perangkat Anda, tidak diunggah ke server.</span>}
        </button>
        <input
          ref={inputRef}
          data-testid="library-input"
          type="file"
          accept="application/pdf,.pdf"
          multiple
          hidden
          onChange={(e) => {
            if (e.target.files) void addFiles(e.target.files);
            e.target.value = "";
          }}
        />
        {error && <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-[12px] text-red-700" data-testid="library-error">{error}</p>}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-4">
        {items.length === 0 ? (
          <div className="mt-6 px-4 text-center">
            <div className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-accent-soft text-primary">
              <FileText size={18} />
            </div>
            <p className="mt-3 text-[13.5px] font-semibold text-ink">Pustaka masih kosong</p>
            <p className="mt-1 text-[12px] leading-relaxed text-slate-500">
              PDF di sini jadi bahan Diskusi AI dan saran ghost-text. Setiap jawaban menunjuk halaman sumbernya.
            </p>
          </div>
        ) : (
          <ul className="space-y-2.5">
            {items.map((it) => {
              const work = itemToWork(it);
              const cited = citedIds.includes(work.id);
              const isEdit = editing === it.id;
              return (
                <li key={it.id} data-testid="library-item" className="rounded-xl border border-secondary bg-white p-3.5 shadow-[0_1px_2px_rgba(7,9,10,0.04)]">
                  {isEdit ? (
                    <div className="space-y-2">
                      <label className="block text-[11px] font-semibold text-slate-500">
                        Judul
                        <input
                          data-testid="lib-title"
                          value={it.title}
                          onChange={(e) => update(it.id, { title: e.target.value })}
                          className="mt-0.5 w-full rounded-md border border-secondary px-2 py-1.5 text-[13px] font-normal text-ink outline-none focus:border-primary"
                        />
                      </label>
                      <label className="block text-[11px] font-semibold text-slate-500">
                        Penulis (pisahkan dengan ;)
                        <input
                          data-testid="lib-authors"
                          value={it.authors}
                          placeholder="Wijaya, B.; Lestari, D."
                          onChange={(e) => update(it.id, { authors: e.target.value })}
                          className="mt-0.5 w-full rounded-md border border-secondary px-2 py-1.5 text-[13px] font-normal text-ink outline-none focus:border-primary"
                        />
                      </label>
                      <div className="flex items-end gap-2">
                        <label className="block w-24 text-[11px] font-semibold text-slate-500">
                          Tahun
                          <input
                            data-testid="lib-year"
                            inputMode="numeric"
                            value={it.year ?? ""}
                            onChange={(e) => {
                              const n = parseInt(e.target.value.replace(/\D/g, "").slice(0, 4), 10);
                              update(it.id, { year: Number.isFinite(n) ? n : null });
                            }}
                            className="mt-0.5 w-full rounded-md border border-secondary px-2 py-1.5 text-[13px] font-normal text-ink outline-none focus:border-primary"
                          />
                        </label>
                        <button
                          data-testid="lib-save"
                          onClick={() => setEditing(null)}
                          className="ml-auto inline-flex items-center gap-1 rounded-md bg-primary px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-primary-dark"
                        >
                          <Check size={13} /> Simpan
                        </button>
                      </div>
                      {!it.authors.trim() && <p className="text-[11.5px] text-amber-700">Isi penulis agar sitasi tidak tertulis &quot;t.p.&quot;.</p>}
                    </div>
                  ) : (
                    <>
                      <div className="text-[13.5px] font-semibold leading-snug text-ink">{it.title}</div>
                      <div className="mt-1 text-[12px] text-slate-500">
                        {(it.authors || "Penulis belum diisi") + " · " + (it.year ?? "t.t.") + " · " + it.pages.length + " hlm."}
                      </div>
                      <div className="mt-3 flex items-center gap-1.5">
                        <button
                          data-testid="lib-cite"
                          onClick={() => onInsert(work)}
                          className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[12px] font-semibold transition ${
                            cited ? "bg-accent-soft text-primary" : "bg-primary text-white hover:bg-primary-dark"
                          }`}
                        >
                          {cited ? <Check size={12} /> : <Plus size={12} />} {cited ? "Tersitasi" : "Sitasi"}
                        </button>
                        <button
                          data-testid="lib-open"
                          onClick={() => onOpen(it.id)}
                          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[12px] font-medium text-slate-600 hover:bg-slate-100 hover:text-ink"
                        >
                          <BookOpen size={12} /> Baca
                        </button>
                        <button onClick={() => setEditing(it.id)} aria-label="Edit data PDF" className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
                          <Pencil size={13} />
                        </button>
                        <button onClick={() => void remove(it.id)} aria-label="Hapus dari pustaka" className="ml-auto rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600">
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
