"use client";

import type { JSONContent } from "@tiptap/react";
import type { Work } from "./types";
import { orderWorks, reference, type CiteStyle } from "./styles";
import { latexToLinear } from "./media";

/**
 * Ekspor naskah ke Word (.docx) dan PDF, mengikuti format umum skripsi di Indonesia:
 * Times New Roman 12, spasi 1,5, rata kiri-kanan, menjorok baris pertama,
 * margin kiri 4 cm, atas 4 cm, kanan 3 cm, bawah 3 cm.
 */

const CM = 567; // twip per cm
const FONT = "Times New Roman";

const fileName = (title: string, ext: string) =>
  (title.trim() || "Naskah Cumlaude").replace(/[\\/:*?"<>|]+/g, "").slice(0, 80) + "." + ext;


/** Lebar maksimum gambar di Word: lebar bidang ketik A4 dengan margin 4/3 cm (14 cm ≈ 529 px pada 96 dpi). */
const MAX_IMG_PX = 529;

interface DocImage {
  data: Uint8Array;
  type: "png" | "jpg" | "gif";
  width: number;
  height: number;
}

async function loadImage(src: string, wantWidth?: number): Promise<DocImage | null> {
  try {
    const blob = await (await fetch(src)).blob();
    const bmp = await createImageBitmap(blob);
    const natural = { w: bmp.width, h: bmp.height };
    bmp.close();
    const width = Math.min(wantWidth || natural.w, MAX_IMG_PX);
    const height = Math.round((natural.h / natural.w) * width);
    const type = blob.type.includes("png") ? "png" : blob.type.includes("gif") ? "gif" : "jpg";
    return { data: new Uint8Array(await blob.arrayBuffer()), type, width, height };
  } catch {
    return null;
  }
}

function collect(n: JSONContent | null | undefined, type: string, out: JSONContent[] = []) {
  if (!n) return out;
  if (n.type === type) out.push(n);
  (n.content ?? []).forEach((c) => collect(c, type, out));
  return out;
}

const plain = (n: JSONContent): string =>
  n.type === "text" ? (n.text ?? "") : n.type === "citation" ? String(n.attrs?.label ?? "") : (n.content ?? []).map(plain).join("");

export async function exportDocx(title: string, content: JSONContent | null, works: Work[], style: CiteStyle = "apa", citedIds: string[] = []) {
  const d = await import("docx");
  const { Document, Packer, Paragraph, TextRun, AlignmentType, PageBreak, ExternalHyperlink, Table, TableRow, TableCell, WidthType, BorderStyle, ImageRun } = d;
  const images = new Map<string, DocImage | null>();
  for (const img of collect(content, "image")) {
    const src = String(img.attrs?.src ?? "");
    if (src && !images.has(src)) images.set(src, await loadImage(src, Number(img.attrs?.width) || undefined));
  }
  // Rumus ditulis dalam format linear: di Word, blok teksnya lalu tekan Alt+= agar jadi persamaan.
  const mathRun = (latex: string) => new TextRun({ text: latexToLinear(latex), italics: true, font: "Cambria Math" });
  const ALIGN = { left: AlignmentType.LEFT, center: AlignmentType.CENTER, right: AlignmentType.RIGHT, justify: AlignmentType.JUSTIFIED } as const;
  const alignOf = (n: JSONContent, fallback: (typeof ALIGN)[keyof typeof ALIGN]) => ALIGN[(n.attrs?.textAlign as keyof typeof ALIGN) ?? ""] ?? fallback;

  const runs = (nodes: JSONContent[] = [], extra: { bold?: boolean } = {}) =>
    nodes.map((n) => {
      if (n.type === "inlineMath") return mathRun(String(n.attrs?.latex ?? ""));
      const marks = new Set((n.marks ?? []).map((m) => m.type));
      return new TextRun({
        text: n.type === "citation" ? String(n.attrs?.label ?? "") : (n.text ?? ""),
        bold: extra.bold || marks.has("bold"),
        italics: marks.has("italic"),
        underline: marks.has("underline") ? {} : undefined,
        strike: marks.has("strike"),
        font: FONT,
      });
    });

  const body: (InstanceType<typeof Paragraph> | InstanceType<typeof Table>)[] = [];
  if (title.trim()) {
    body.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 480, line: 360 },
        children: [new TextRun({ text: title.trim().toUpperCase(), bold: true, size: 28, font: FONT })],
      }),
    );
  }

  const block = (n: JSONContent, list?: { ordered: boolean; index: number }, quote = false) => {
    if (n.type === "heading") {
      const text = plain(n).trim();
      const isChapter = n.attrs?.level === 2 && /^bab\b/i.test(text);
      if (isChapter && body.length > 1) body.push(new Paragraph({ children: [new PageBreak()] }));
      body.push(
        new Paragraph({
          alignment: alignOf(n, isChapter ? AlignmentType.CENTER : AlignmentType.LEFT),
          spacing: { before: 240, after: 240, line: 360 },
          keepNext: true,
          children: runs(n.content, { bold: true }),
        }),
      );
    } else if (n.type === "paragraph") {
      if (!n.content?.length) return;
      body.push(
        new Paragraph({
          alignment: alignOf(n, AlignmentType.JUSTIFIED),
          spacing: { line: quote ? 240 : 360, after: 120 },
          indent: list
            ? { left: Math.round(1.25 * CM), hanging: Math.round(0.63 * CM) }
            : quote
              ? { left: Math.round(1.25 * CM), right: Math.round(1.25 * CM) }
              : { firstLine: Math.round(1.25 * CM) },
          children: [
            ...(list ? [new TextRun({ text: list.ordered ? `${list.index}.\t` : "•\t", font: FONT })] : []),
            ...runs(n.content),
          ],
        }),
      );
    } else if (n.type === "image") {
      const img = images.get(String(n.attrs?.src ?? ""));
      if (!img) return;
      body.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 120, after: 120 },
          keepNext: true,
          children: [new ImageRun({ type: img.type, data: img.data, transformation: { width: img.width, height: img.height } })],
        }),
      );
    } else if (n.type === "blockMath") {
      body.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 120, after: 120, line: 360 },
          children: [mathRun(String(n.attrs?.latex ?? ""))],
        }),
      );
    } else if (n.type === "bulletList" || n.type === "orderedList") {
      (n.content ?? []).forEach((li, i) =>
        (li.content ?? []).forEach((child, j) =>
          j === 0 ? block(child, { ordered: n.type === "orderedList", index: i + 1 }) : block(child),
        ),
      );
    } else if (n.type === "blockquote") {
      (n.content ?? []).forEach((c) => block(c, undefined, true));
    } else if (n.type === "table") {
      const border = { style: BorderStyle.SINGLE, size: 4, color: "000000" };
      const rows = (n.content ?? []).map(
        (r) =>
          new TableRow({
            children: (r.content ?? []).map(
              (cell) =>
                new TableCell({
                  borders: { top: border, bottom: border, left: border, right: border },
                  children: (cell.content ?? [{ type: "paragraph" }]).map(
                    (p) => new Paragraph({ spacing: { line: 240 }, children: runs(p.content, { bold: cell.type === "tableHeader" }) }),
                  ),
                }),
            ),
          }),
      );
      if (rows.length) body.push(new Table({ rows, width: { size: 100, type: WidthType.PERCENTAGE } }));
      body.push(new Paragraph({ children: [] }));
    } else if (n.content) {
      n.content.forEach((c) => block(c));
    }
  };
  (content?.content ?? []).forEach((n) => block(n));

  if (works.length) {
    body.push(new Paragraph({ children: [new PageBreak()] }));
    body.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 360 },
        children: [new TextRun({ text: "DAFTAR PUSTAKA", bold: true, font: FONT })],
      }),
    );
    orderWorks(works, style, citedIds).forEach((w, i) => {
      const r = reference(w, style, i + 1);
      const children: (InstanceType<typeof TextRun> | InstanceType<typeof ExternalHyperlink>)[] = [
        ...(r.marker ? [new TextRun({ text: r.marker + "\t", font: FONT })] : []),
        ...r.parts.map((p) => new TextRun({ text: p.text, italics: p.italic, font: FONT })),
      ];
      if (r.doi)
        children.push(
          new TextRun({ text: " ", font: FONT }),
          new ExternalHyperlink({ link: `https://doi.org/${r.doi}`, children: [new TextRun({ text: `https://doi.org/${r.doi}`, font: FONT })] }),
        );
      body.push(
        new Paragraph({
          spacing: { line: 240, after: 240 },
          indent: { left: Math.round(1.27 * CM), hanging: Math.round(1.27 * CM) },
          children,
        }),
      );
    });
  }

  const doc = new Document({
    creator: "Cumlaude AI",
    title: title || "Naskah",
    styles: { default: { document: { run: { font: FONT, size: 24 } } } },
    sections: [
      {
        properties: {
          page: {
            size: { width: Math.round(21 * CM), height: Math.round(29.7 * CM) },
            margin: { top: 4 * CM, left: 4 * CM, right: 3 * CM, bottom: 3 * CM },
          },
        },
        children: body,
      },
    ],
  });
  const blob = await Packer.toBlob(doc);
  download(blob, fileName(title, "docx"));
}

function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/** PDF lewat dialog cetak browser (Simpan sebagai PDF), dari halaman bersih berformat A4. */
export async function exportPdf(title: string, html: string, works: Work[], style: CiteStyle = "apa", citedIds: string[] = []) {
  // Rumus dari editor hanya membawa LaTeX-nya; render ulang dengan KaTeX untuk dicetak.
  if (html.includes("data-latex")) {
    const katex = (await import("katex")).default;
    const holder = document.createElement("div");
    holder.innerHTML = html;
    holder.querySelectorAll<HTMLElement>("[data-latex]").forEach((el) => {
      const block = el.getAttribute("data-type") === "block-math";
      el.innerHTML = katex.renderToString(el.getAttribute("data-latex") ?? "", { displayMode: block, throwOnError: false });
    });
    html = holder.innerHTML;
  }
  const refs = orderWorks(works, style, citedIds)
    .map((w, i) => {
      const r = reference(w, style, i + 1);
      const body = r.parts.map((p) => (p.italic ? `<em>${esc(p.text)}</em>` : esc(p.text))).join("");
      return `<p class="ref">${r.marker ? esc(r.marker) + " " : ""}${body}${r.doi ? ` https://doi.org/${esc(r.doi)}` : ""}</p>`;
    })
    .join("");
  const page = `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>${esc(title || "Naskah")}</title><link rel="stylesheet" href="${location.origin}/katex/katex.min.css"><style>
    @page { size: A4; margin: 4cm 3cm 3cm 4cm; }
    body { font-family: "Times New Roman", Times, serif; font-size: 12pt; line-height: 1.5; color: #000; margin: 0; }
    h1.title { text-align: center; font-size: 14pt; text-transform: uppercase; margin: 0 0 24pt; }
    h2, h3 { font-size: 12pt; margin: 12pt 0; break-after: avoid; }
    h2.bab { text-align: center; break-before: page; }
    p { text-align: justify; text-indent: 1.25cm; margin: 0 0 6pt; }
    table { width: 100%; border-collapse: collapse; margin: 6pt 0 12pt; line-height: 1.15; }
    th, td { border: 1px solid #000; padding: 3pt 5pt; vertical-align: top; }
    td p, th p, blockquote p { text-indent: 0; }
    blockquote { margin: 6pt 1.25cm; line-height: 1.15; }
    li p { text-indent: 0; }
    .cite { white-space: nowrap; }
    img { display: block; max-width: 100%; height: auto; margin: 6pt auto 12pt; break-inside: avoid; }
    div[data-type="block-math"] { margin: 6pt 0 12pt; text-align: center; }
    .refs { break-before: page; }
    .refs h2 { text-align: center; }
    p.ref { text-indent: -1.27cm; padding-left: 1.27cm; line-height: 1.15; margin-bottom: 12pt; text-align: left; }
  </style></head><body>
    ${title.trim() ? `<h1 class="title">${esc(title.trim())}</h1>` : ""}
    ${html.replace(/<h2>(\s*BAB\b)/gi, '<h2 class="bab">$1')}
    ${works.length ? `<section class="refs"><h2>DAFTAR PUSTAKA</h2>${refs}</section>` : ""}
  </body></html>`;

  document.getElementById("print-frame")?.remove();
  const frame = document.createElement("iframe");
  frame.id = "print-frame";
  frame.setAttribute("data-testid", "print-frame");
  frame.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0;";
  document.body.appendChild(frame);
  const w = frame.contentWindow!;
  w.document.open();
  w.document.write(page);
  w.document.close();
  // Bab pertama tidak perlu didahului halaman kosong.
  const first = w.document.querySelector("h2.bab");
  if (first && !first.previousElementSibling?.matches("p, ul, ol, h3, h2")) first.classList.add("first");
  w.document.head.insertAdjacentHTML("beforeend", "<style>h2.bab.first{break-before:auto}</style>");
  // Tunggu stylesheet dan font rumus termuat, agar rumus tidak tercetak sebagai teks mentah.
  const css = w.document.querySelector<HTMLLinkElement>("link[rel=stylesheet]");
  const cssReady = new Promise<void>((res) => {
    if (!css || css.sheet) return res();
    css.addEventListener("load", () => res(), { once: true });
    css.addEventListener("error", () => res(), { once: true });
    setTimeout(res, 2500);
  });
  void cssReady
    .then(() => Promise.race([w.document.fonts.ready, new Promise((r) => setTimeout(r, 2500))]))
    .then(() =>
      setTimeout(() => {
        w.focus();
        w.print();
      }, 150),
    );
}
