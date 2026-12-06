import type { LibraryItem } from "./library";

/** Telusuri klaim di naskah ke kalimat paling cocok di PDF sumber. Semua berjalan di browser. */

const STOP = new Set(
  "yang dan di ke dari untuk dengan pada dalam ini itu atau juga tidak adalah sebagai oleh akan dapat telah karena bahwa lebih para serta sehingga namun tersebut menurut the of and to in a is for on that with as are by be this from an or at it was were which their these its can has have not".split(" "),
);

const words = (t: string) => (t.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) ?? []).filter((w) => !STOP.has(w));

/** Kata sama, atau berbagi akar ≥5 huruf (menulis ~ penulisan tidak, tapi literasi ~ literasinya ya). */
const same = (a: string, b: string) => a === b || (a.length >= 5 && b.length >= 5 && (a.startsWith(b.slice(0, 5)) && b.startsWith(a.slice(0, 5))));

export interface Evidence {
  page: number;
  sentence: string;
  /** 0..1: porsi kata kunci klaim yang ditemukan di kalimat ini */
  score: number;
}

export function splitSentences(page: string): string[] {
  return page
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+(?=["“(\p{Lu}\p{N}])/u)
    .map((s) => s.trim())
    .filter((s) => s.length >= 25);
}

/** Cari kalimat pendukung klaim. `preferPage` (dari "hlm. N") diberi sedikit bobot tambahan. */
export function findEvidence(item: LibraryItem, claim: string, preferPage?: number, k = 3): Evidence[] {
  const q = [...new Set(words(claim))];
  if (q.length === 0) return [];
  const out: Evidence[] = [];
  item.pages.forEach((text, i) => {
    const sents = splitSentences(text);
    sents.forEach((s, j) => {
      // Gabung dengan kalimat berikutnya agar klaim yang merangkum dua kalimat tetap tertangkap.
      for (const span of [s, j + 1 < sents.length ? s + " " + sents[j + 1] : null]) {
        if (!span) continue;
        const w = words(span);
        const hit = q.filter((t) => w.some((x) => same(t, x))).length;
        if (!hit) continue;
        const lenPenalty = span === s ? 1 : 0.9;
        let score = (hit / q.length) * lenPenalty;
        if (preferPage === i + 1) score = Math.min(1, score + 0.08);
        out.push({ page: i + 1, sentence: span, score });
      }
    });
  });
  out.sort((a, b) => b.score - a.score);
  const seen = new Set<string>();
  return out.filter((e) => {
    const key = e.page + e.sentence.slice(0, 60);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).slice(0, k);
}

export function strength(score: number): "kuat" | "sedang" | "lemah" {
  return score >= 0.6 ? "kuat" : score >= 0.35 ? "sedang" : "lemah";
}

/** Ambil klaim: kalimat terakhir sebelum sitasi (minimal ±25 huruf), tanpa label sitasi lain. */
export function claimBefore(text: string): string {
  const clean = text.replace(/\([^()]*\b(19|20)\d\d[^()]*\)/g, "").replace(/\s+/g, " ").trim();
  const parts = clean.split(/(?<=[.!?])\s+/);
  let claim = parts.pop() ?? "";
  while (claim.replace(/[.!?\s]/g, "").length < 25 && parts.length) claim = parts.pop() + " " + claim;
  return claim.trim();
}
