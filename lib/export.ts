"use client";

import type { JSONContent } from "@tiptap/react";
import type { Work } from "./types";
import { orderWorks, reference, type CiteStyle } from "./styles";

/**
 * Ekspor naskah ke Word (.docx) dan PDF, mengikuti format umum skripsi di Indonesia:
 * Times New Roman 12, spasi 1,5, rata kiri-kanan, menjorok baris pertama,
 * margin kiri 4 cm, atas 4 cm, kanan 3 cm, bawah 3 cm.
 */

const CM = 567; // twip per cm
const FONT = "Times New Roman";

const fileName = (title: string, ext: string) =>
  (title.trim() || "Naskah Cumlaude").replace(/[\\/:*?"<>|]+/g, "").slice(0, 80) + "." + ext;


const plain = (n: JSONContent): string =>
  n.type === "text" ? (n.text ?? "") : n.type === "citation" ? String(n.attrs?.label ?? "") : (n.content ?? []).map(plain).join("");

export async function exportDocx(title: string, content: JSONContent | null, works: Work[], style: CiteStyle = "apa", citedIds: string[] = []) {
  const d = await import("docx");
  const { Document, Packer, Paragraph, TextRun, AlignmentType, PageBreak, ExternalHyperlink, Table, TableRow, TableCell, WidthType, BorderStyle } = d;
  const ALIGN = { left: AlignmentType.LEFT, center: AlignmentType.CENTER, right: AlignmentType.RIGHT, justify: AlignmentType.JUSTIFIED } as const;
  const alignOf = (n: JSONContent, fallback: (typeof ALIGN)[keyof typeof ALIGN]) => ALIGN[(n.attrs?.textAlign as keyof typeof ALIGN) ?? ""] ?? fallback;

  const runs = (nodes: JSONContent[] = [], extra: { bold?: boolean } = {}) =>
    nodes.map((n) => {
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
export function exportPdf(title: string, html: string, works: Work[], style: CiteStyle = "apa", citedIds: string[] = []) {
  const refs = orderWorks(works, style, citedIds)
    .map((w, i) => {
      const r = reference(w, style, i + 1);
      const body = r.parts.map((p) => (p.italic ? `<em>${esc(p.text)}</em>` : esc(p.text))).join("");
      return `<p class="ref">${r.marker ? esc(r.marker) + " " : ""}${body}${r.doi ? ` https://doi.org/${esc(r.doi)}` : ""}</p>`;
    })
    .join("");
  const page = `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>${esc(title || "Naskah")}</title><style>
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
  setTimeout(() => {
    w.focus();
    w.print();
  }, 150);
}
