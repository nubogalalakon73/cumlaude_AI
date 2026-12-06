import type { Node as PMNode } from "@tiptap/pm/model";
import type { LibraryItem } from "./library";
import type { Work } from "./types";
import { findEvidence, strength, type Evidence } from "./trace";

/**
 * Review klaim: periksa setiap kalimat naskah.
 * - Kalimat bersitasi PDF → dicocokkan ke kalimat di PDF-nya.
 * - Kalimat bersitasi sumber online → dicocokkan ke abstraknya bila ada.
 * - Kalimat berisi klaim faktual tanpa sitasi → ditandai, dan dicarikan PDF pendukung di pustaka.
 * Semua berjalan di browser, tanpa AI.
 */

export type ClaimStatus = "supported" | "weak" | "missing" | "uncited" | "unverifiable";

export interface ClaimReview {
  status: ClaimStatus;
  claim: string;
  /** Rentang kalimat di dokumen */
  from: number;
  to: number;
  /** Posisi node sitasi yang dinilai (untuk membuka penelusuran) */
  citePos?: number;
  workId?: string;
  sourceLabel?: string;
  page?: number;
  evidence?: Evidence;
  /** Untuk kalimat tanpa sitasi: PDF di pustaka yang tampak mendukung */
  suggestion?: { itemId: string; evidence: Evidence };
}

const OBJ = "￼";

// Penanda klaim faktual yang biasanya wajib bersitasi.
const NEEDS_CITE =
  /\d+([.,]\d+)?\s?(%|persen)|\b(19|20)\d\d\b|\b(penelitian|studi|riset|survei|data|menurut|menunjukkan|membuktikan|ditemukan|terbukti|mayoritas|sebagian besar|meningkat|menurun|berpengaruh|signifikan|para ahli)\b/i;

/** Bagian yang biasanya tidak memuat klaim (judul bab, daftar). */
const isSkippable = (s: string) => s.length < 30 || !/\s/.test(s) || /^(bab|daftar|lampiran)\b/i.test(s);

export function reviewDoc(doc: PMNode, sources: Record<string, Work>, library: LibraryItem[]): ClaimReview[] {
  const byId = new Map(library.map((it) => [it.id, it]));
  const out: ClaimReview[] = [];

  doc.descendants((block, blockPos) => {
    if (!block.isTextblock) return true;
    if (block.type.name === "heading") return false;

    // Teks blok dengan peta huruf → posisi dokumen; sitasi diganti satu karakter penanda.
    let text = "";
    const posAt: number[] = [];
    const cites = new Map<number, PMNode>(); // indeks huruf → node sitasi
    block.forEach((child, offset) => {
      const start = blockPos + 1 + offset;
      if (child.isText) {
        const t = child.text ?? "";
        for (let i = 0; i < t.length; i++) {
          text += t[i];
          posAt.push(start + i);
        }
      } else if (child.type.name === "citation") {
        cites.set(text.length, child);
        text += OBJ;
        posAt.push(start);
      }
    });
    if (!text.trim()) return false;

    // Pecah kalimat: titik/tanya/seru diikuti spasi atau akhir blok.
    const re = /[^.!?]+(?:[.!?]+(?=\s|$)|$)/g;
    for (const m of text.matchAll(re)) {
      const raw = m[0];
      const lead = raw.length - raw.trimStart().length;
      const s = (m.index ?? 0) + lead;
      const e = (m.index ?? 0) + raw.trimEnd().length;
      if (e <= s) continue;
      // Sitasi yang menempel tepat setelah titik ("... kokoh. (Wijaya, 2024)") ikut kalimat ini.
      let end = e;
      while (text[end] === " " && text[end + 1] === OBJ) end += 2;
      const piece = text.slice(s, end);
      const claim = piece.replaceAll(OBJ, "").replace(/\(\s*\)/g, "").replace(/\s+/g, " ").replace(/\s+([.,;:!?])/g, "$1").trim();
      if (isSkippable(claim)) continue;

      const from = posAt[s];
      const to = posAt[end - 1] + 1;
      const inside = [...cites.entries()].filter(([i]) => i >= s && i < end);

      if (inside.length === 0) {
        if (!NEEDS_CITE.test(claim)) continue;
        let suggestion: ClaimReview["suggestion"];
        for (const it of library) {
          const ev = findEvidence(it, claim, undefined, 1)[0];
          if (ev && ev.score >= 0.6 && (!suggestion || ev.score > suggestion.evidence.score)) suggestion = { itemId: it.id, evidence: ev };
        }
        out.push({ status: "uncited", claim, from, to, suggestion });
        continue;
      }

      // Nilai setiap sitasi, ambil yang paling kuat untuk kalimat ini.
      let best: ClaimReview | null = null;
      const rank: Record<ClaimStatus, number> = { supported: 4, weak: 2, unverifiable: 1, missing: 0, uncited: 0 };
      for (const [i, node] of inside) {
        const workId = node.attrs.workId as string;
        const label = node.attrs.label as string;
        const citePos = posAt[i];
        let r: ClaimReview;
        if (workId?.startsWith("pdf:")) {
          const it = byId.get(workId.slice(4));
          const page = (node.attrs.page as number | null) ?? undefined;
          if (!it) r = { status: "missing", claim, from, to, citePos, workId, sourceLabel: label, page };
          else {
            const ev = findEvidence(it, claim, page, 1)[0];
            const ok = ev && strength(ev.score) !== "lemah";
            r = { status: ok ? "supported" : "weak", claim, from, to, citePos, workId, sourceLabel: label, evidence: ev, page };
          }
        } else {
          const w = sources[workId];
          if (w?.abstract) {
            const ev = findEvidence({ id: w.id, pages: [w.abstract] } as LibraryItem, claim, undefined, 1)[0];
            const ok = ev && strength(ev.score) !== "lemah";
            r = { status: ok ? "supported" : "unverifiable", claim, from, to, citePos, workId, sourceLabel: label, evidence: ok ? ev : undefined };
          } else {
            r = { status: "unverifiable", claim, from, to, citePos, workId, sourceLabel: label };
          }
        }
        if (!best || rank[r.status] > rank[best.status] || (r.status === best.status && (r.evidence?.score ?? 0) > (best.evidence?.score ?? 0))) best = r;
      }
      if (best) out.push(best);
    }
    return false;
  });

  return out;
}
