"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight, Loader2, Quote, TriangleAlert } from "lucide-react";
import { getFile, type LibraryItem } from "@/lib/library";
import { findEvidence, strength, type Evidence } from "@/lib/trace";

export interface TraceTarget {
  itemId: string;
  /** Kalimat di naskah atau jawaban AI yang ingin dibuktikan */
  claim?: string;
  /** Halaman yang disebut ("hlm. N"), jika ada */
  page?: number;
  /** Posisi node sitasi di editor, agar halaman bisa ditambahkan ke sitasinya */
  citePos?: number;
}

interface Props {
  item: LibraryItem | undefined;
  target: TraceTarget;
  onClose: () => void;
  onAddPage?: (page: number) => void;
}

type PdfDoc = import("pdfjs-dist").PDFDocumentProxy;
type Rect = { left: number; top: number; width: number; height: number };

const norm = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();

const BADGE: Record<ReturnType<typeof strength>, string> = {
  kuat: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  sedang: "bg-amber-50 text-amber-700 ring-amber-200",
  lemah: "bg-red-50 text-red-700 ring-red-200",
};

/** Panel baca PDF: buka halaman sumber dan sorot kalimat yang mendukung klaim. */
export function SourceViewer({ item, target, onClose, onAddPage }: Props) {
  const evidence = useMemo<Evidence[]>(
    () => {
      if (!item || !target.claim) return [];
      const all = findEvidence(item, target.claim, target.page);
      // Kalau ada bukti yang layak, sembunyikan kandidat lemah supaya tidak membingungkan.
      return all[0] && all[0].score >= 0.35 ? all.filter((e) => e.score >= 0.35) : all.slice(0, 1);
    },
    [item, target.claim, target.page],
  );
  const [active, setActive] = useState(0);
  const [page, setPage] = useState(() => evidence[0]?.page ?? target.page ?? 1);
  const [doc, setDoc] = useState<PdfDoc | null>(null);
  const [noFile, setNoFile] = useState(false);
  const [rendering, setRendering] = useState(false);
  const [rects, setRects] = useState<Rect[]>([]);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const markRef = useRef<HTMLDivElement>(null);

  const chosen = evidence[active];
  const highlight = chosen && chosen.page === page ? chosen.sentence : null;

  // Halaman awal: bukti terkuat, lalu halaman yang disebut, lalu halaman 1.
  useEffect(() => {
    setActive(0);
    setPage(evidence[0]?.page ?? target.page ?? 1);
  }, [evidence, target.page]);

  // Muat berkas PDF asli dari perangkat.
  useEffect(() => {
    if (!item) return;
    let cancelled = false;
    let task: { destroy: () => Promise<void> } | null = null;
    setDoc(null);
    setNoFile(false);
    (async () => {
      const blob = await getFile(item.id).catch(() => undefined);
      if (!blob) {
        if (!cancelled) setNoFile(true);
        return;
      }
      const pdfjs = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
      const t = pdfjs.getDocument({ data: new Uint8Array(await blob.arrayBuffer()) });
      task = t;
      const d = await t.promise;
      if (!cancelled) setDoc(d);
    })().catch(() => !cancelled && setNoFile(true));
    return () => {
      cancelled = true;
      void task?.destroy();
    };
  }, [item]);

  // Gambar halaman dan hitung kotak sorotan.
  useEffect(() => {
    if (!doc || !canvasRef.current || !wrapRef.current) return;
    let cancelled = false;
    let renderTask: { cancel: () => void; promise: Promise<void> } | null = null;
    setRendering(true);
    (async () => {
      const pdfjs = await import("pdfjs-dist");
      const p = await doc.getPage(Math.min(Math.max(1, page), doc.numPages));
      const base = p.getViewport({ scale: 1 });
      const cssW = wrapRef.current!.clientWidth || 460;
      const viewport = p.getViewport({ scale: cssW / base.width });
      const dpr = window.devicePixelRatio || 1;
      const canvas = canvasRef.current!;
      canvas.width = Math.floor(viewport.width * dpr);
      canvas.height = Math.floor(viewport.height * dpr);
      canvas.style.width = `${viewport.width}px`;
      canvas.style.height = `${viewport.height}px`;
      renderTask = p.render({ canvas, viewport, transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : undefined });
      await renderTask.promise;
      if (cancelled) return;
      setSize({ w: viewport.width, h: viewport.height });

      if (!highlight) {
        setRects([]);
        return;
      }
      // Peta huruf → potongan teks, dengan spasi dirapatkan seperti saat PDF dibaca.
      const content = await p.getTextContent();
      const items = content.items.filter((it) => "str" in it) as { str: string; transform: number[]; width: number; hasEOL: boolean }[];
      let text = "";
      const map: { item: number; ch: number }[] = [];
      const push = (c: string, item: number, ch: number) => {
        const ws = /\s/.test(c);
        if (ws && (text === "" || text.endsWith(" "))) return;
        text += ws ? " " : c.toLowerCase();
        map.push({ item, ch });
      };
      items.forEach((it, i) => {
        const next = items[i + 1]?.str ?? "";
        const hyphen = it.hasEOL && it.str.endsWith("-") && /^\p{Ll}/u.test(next);
        const s = hyphen ? it.str.slice(0, -1) : it.str;
        for (let c = 0; c < s.length; c++) push(s[c], i, c);
        if (it.hasEOL && !hyphen) push(" ", -1, 0);
      });
      const needle = norm(highlight);
      let start = text.indexOf(needle);
      let end = start + needle.length;
      if (start < 0) {
        start = text.indexOf(needle.slice(0, 60));
        end = start + needle.length;
      }
      if (start < 0) {
        setRects([]);
        return;
      }
      // Kelompokkan rentang huruf per potongan, lalu ubah ke kotak di layar.
      const span = new Map<number, [number, number]>();
      for (let k = start; k < Math.min(end, map.length); k++) {
        const m = map[k];
        if (m.item < 0) continue;
        const r = span.get(m.item);
        span.set(m.item, r ? [Math.min(r[0], m.ch), Math.max(r[1], m.ch + 1)] : [m.ch, m.ch + 1]);
      }
      const out: Rect[] = [];
      for (const [i, [a, b]] of span) {
        const it = items[i];
        const tx = pdfjs.Util.transform(viewport.transform, it.transform);
        const h = Math.hypot(tx[2], tx[3]);
        const w = it.width * viewport.scale;
        const len = Math.max(1, it.str.length);
        out.push({ left: tx[4] + (w * a) / len, top: tx[5] - h, width: (w * (b - a)) / len, height: h * 1.18 });
      }
      setRects(out);
    })()
      .catch(() => {})
      .finally(() => !cancelled && setRendering(false));
    return () => {
      cancelled = true;
      renderTask?.cancel();
    };
  }, [doc, page, highlight]);

  useEffect(() => {
    markRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [rects]);

  if (!item) {
    return (
      <div className="flex h-full flex-col p-4">
        <button onClick={onClose} className="inline-flex items-center gap-1 text-[13px] text-slate-600 hover:text-ink">
          <ArrowLeft size={14} /> Kembali
        </button>
        <p className="mt-6 text-sm text-slate-600">PDF sumber sitasi ini sudah tidak ada di pustaka. Unggah ulang untuk menelusurinya.</p>
      </div>
    );
  }

  const total = item.pages.length;
  const level = chosen ? strength(chosen.score) : null;

  return (
    <div className="flex h-full flex-col" data-testid="source-viewer">
      <div className="border-b border-secondary/70 px-4 py-3">
        <button onClick={onClose} data-testid="viewer-close" className="inline-flex items-center gap-1 text-[12.5px] text-slate-500 hover:text-ink">
          <ArrowLeft size={14} /> Kembali ke panel
        </button>
        <div className="mt-1.5 text-[14px] font-semibold leading-snug text-ink">{item.title}</div>
        <div className="text-[12px] text-slate-500">
          {(item.authors || "Penulis belum diisi") + " · " + (item.year ?? "t.t.")}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto">
        {target.claim && (
          <section className="space-y-2 border-b border-secondary/70 bg-white px-4 py-3">
            <div className="text-[11.5px] font-semibold text-slate-500">Klaim di naskah</div>
            <p data-testid="viewer-claim" className="text-[13px] italic leading-relaxed text-slate-700">“{target.claim}”</p>

            {evidence.length === 0 || level === "lemah" ? (
              <p data-testid="viewer-weak" className="flex gap-2 rounded-lg bg-red-50 p-2.5 text-[12.5px] leading-relaxed text-red-800">
                <TriangleAlert size={15} className="mt-0.5 shrink-0" />
                Kalimat pendukung tidak ditemukan dengan jelas di PDF ini. Periksa lagi apakah klaim memang berasal dari sumber ini.
              </p>
            ) : null}

            {evidence.length > 0 && (
              <ul className="space-y-1.5">
                {evidence.map((e, i) => {
                  const lv = strength(e.score);
                  return (
                    <li key={i}>
                      <button
                        data-testid="evidence"
                        onClick={() => {
                          setActive(i);
                          setPage(e.page);
                        }}
                        className={`w-full rounded-lg border px-3 py-2 text-left transition ${
                          i === active ? "border-primary/50 bg-accent-soft/50" : "border-secondary/70 hover:border-accent/50"
                        }`}
                      >
                        <span className="flex items-center gap-2 text-[11.5px]">
                          <span className="font-semibold text-ink">hlm. {e.page}</span>
                          <span className={`rounded px-1.5 py-px font-medium ring-1 ${BADGE[lv]}`}>Cocok {lv}</span>
                        </span>
                        <span className="mt-1 line-clamp-3 block text-[12.5px] leading-relaxed text-slate-600">{e.sentence}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}

            {chosen && onAddPage && level !== "lemah" && (
              <button
                data-testid="viewer-add-page"
                onClick={() => onAddPage(chosen.page)}
                className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-primary-dark"
              >
                <Quote size={12} /> Tambahkan hlm. {chosen.page} ke sitasi
              </button>
            )}
          </section>
        )}

        <div className="flex items-center justify-between px-4 py-2 text-[12.5px] text-slate-600">
          <button
            aria-label="Halaman sebelumnya"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="rounded p-1 hover:bg-slate-100 disabled:opacity-30"
          >
            <ChevronLeft size={16} />
          </button>
          <span data-testid="viewer-page">
            hlm. {page} / {total} {rendering && <Loader2 size={12} className="ml-1 inline animate-spin" />}
          </span>
          <button
            aria-label="Halaman berikutnya"
            disabled={page >= total}
            onClick={() => setPage((p) => p + 1)}
            className="rounded p-1 hover:bg-slate-100 disabled:opacity-30"
          >
            <ChevronRight size={16} />
          </button>
        </div>

        <div ref={wrapRef} className="px-4 pb-6">
          {noFile ? (
            <div className="rounded-lg border border-secondary/70 bg-white p-4 text-[13px] leading-relaxed text-slate-700">
              <p className="mb-2 text-[11.5px] text-slate-400">Tampilan teks. Berkas PDF asli belum tersimpan, unggah ulang untuk melihat halaman aslinya.</p>
              <PageText text={item.pages[page - 1] ?? ""} highlight={highlight} />
            </div>
          ) : (
            <div className="relative mx-auto overflow-hidden rounded-md bg-white shadow-[0_1px_3px_rgba(7,9,10,0.12)]" style={size.w ? { width: size.w, height: size.h } : undefined}>
              <canvas ref={canvasRef} data-testid="viewer-canvas" className="block" />
              {rects.map((r, i) => (
                <div
                  key={i}
                  ref={i === 0 ? markRef : undefined}
                  data-testid="trace-highlight"
                  className="pointer-events-none absolute rounded-[2px] bg-yellow-300/45 mix-blend-multiply"
                  style={r}
                />
              ))}
              {!doc && (
                <div className="grid h-60 place-items-center text-slate-400">
                  <Loader2 size={18} className="animate-spin" />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function PageText({ text, highlight }: { text: string; highlight: string | null }) {
  const clean = text.replace(/\s+/g, " ");
  const at = highlight ? clean.indexOf(highlight) : -1;
  if (at < 0) return <p>{clean}</p>;
  return (
    <p>
      {clean.slice(0, at)}
      <mark data-testid="trace-highlight" className="rounded bg-yellow-200 px-0.5">
        {highlight}
      </mark>
      {clean.slice(at + (highlight?.length ?? 0))}
    </p>
  );
}
