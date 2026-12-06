import type { Work } from "./types";
import { apaReference, initials, sortKey, surname } from "./citation";

/** Gaya sitasi yang didukung. Semua berbahasa Indonesia ("dkk.", "hlm.", "t.t."). */
export type CiteStyle = "apa" | "ieee" | "harvard" | "chicago";

export const STYLE_OPTIONS: { id: CiteStyle; label: string; hint: string }[] = [
  { id: "apa", label: "APA 7", hint: "(Wijaya, 2024)" },
  { id: "harvard", label: "Harvard", hint: "(Wijaya 2024)" },
  { id: "chicago", label: "Chicago", hint: "(Wijaya 2024, 12)" },
  { id: "ieee", label: "IEEE", hint: "[1]" },
];

export interface RefPart {
  text: string;
  italic?: boolean;
}
export interface Reference {
  /** Nomor di depan entri (IEEE) */
  marker?: string;
  parts: RefPart[];
  doi: string | null;
}

const year = (w: Work) => (w.year ?? "t.t.").toString();
const doiOf = (w: Work) => (w.doi ? w.doi.replace(/^https?:\/\/(dx\.)?doi\.org\//, "") : null);
const title = (w: Work) => w.title.replace(/\.$/, "");

function who(w: Work, sep: string) {
  const a = w.authors;
  if (a.length === 0) return `"${w.title.split(/\s+/).slice(0, 3).join(" ")}"`;
  if (a.length === 1) return surname(a[0]);
  if (a.length === 2) return `${surname(a[0])}${sep}${surname(a[1])}`;
  return `${surname(a[0])} dkk.`;
}

/** Sitasi dalam teks. `n` = nomor urut kemunculan (IEEE), `page` = halaman kutipan. */
export function inText(w: Work, style: CiteStyle, opts: { n?: number; page?: number | null } = {}) {
  const pg = opts.page ? opts.page : null;
  switch (style) {
    case "ieee":
      return `[${opts.n || "?"}${pg ? `, hlm. ${pg}` : ""}]`;
    case "harvard":
      return `(${who(w, " & ")} ${year(w)}${pg ? `, hlm. ${pg}` : ""})`;
    case "chicago":
      return `(${who(w, " dan ")} ${year(w)}${pg ? `, ${pg}` : ""})`;
    default:
      return `(${who(w, " & ")}, ${year(w)}${pg ? `, hlm. ${pg}` : ""})`;
  }
}

/** "Budi Wijaya" / "Wijaya, Budi" → { last: "Wijaya", first: "Budi" } */
function split(name: string) {
  const clean = name.trim().replace(/\s+/g, " ");
  if (clean.includes(",")) {
    const [last, ...rest] = clean.split(",");
    return { last: last.trim(), first: rest.join(" ").trim() };
  }
  const parts = clean.split(" ");
  return { last: parts.pop() ?? clean, first: parts.join(" ") };
}

function joinList(names: string[], and: string) {
  if (names.length <= 1) return names.join("");
  return `${names.slice(0, -1).join(", ")}${names.length > 2 ? "," : ""} ${and} ${names[names.length - 1]}`;
}

export function reference(w: Work, style: CiteStyle, n?: number): Reference {
  const doi = doiOf(w);
  const venue = w.venue;
  if (style === "apa") {
    const r = apaReference(w);
    return { parts: [{ text: r.lead }, ...(venue ? [{ text: " " }, { text: venue, italic: true }, { text: "." }] : [])], doi };
  }
  if (style === "harvard") {
    const names = w.authors.map((a) => {
      const ini = initials(a);
      return ini ? `${surname(a)}, ${ini}` : surname(a);
    });
    const auth = joinList(names, "dan");
    return {
      parts: [
        { text: `${auth ? auth + " " : ""}(${year(w)}) ` },
        venue ? { text: `'${title(w)}', ` } : { text: `${title(w)}. `, italic: true },
        ...(venue ? [{ text: venue, italic: true }, { text: "." }] : []),
      ],
      doi,
    };
  }
  if (style === "chicago") {
    const names = w.authors.map((a, i) => {
      const s = split(a);
      return i === 0 && s.first ? `${s.last}, ${s.first}` : `${s.first} ${s.last}`.trim();
    });
    const auth = joinList(names, "dan");
    return {
      parts: [
        { text: `${auth ? auth + ". " : ""}${year(w)}. ` },
        venue ? { text: `"${title(w)}." ` } : { text: `${title(w)}. `, italic: true },
        ...(venue ? [{ text: venue, italic: true }, { text: "." }] : []),
      ],
      doi,
    };
  }
  // IEEE: inisial dulu, judul dalam tanda kutip, nomor urut.
  const names = w.authors.map((a) => {
    const s = split(a);
    const ini = s.first
      .split(/[\s.]+/)
      .filter(Boolean)
      .map((p) => p[0].toUpperCase() + ".")
      .join(" ");
    return `${ini ? ini + " " : ""}${s.last}`;
  });
  const auth = names.length > 6 ? `${names[0]} dkk.` : joinList(names, "dan");
  return {
    marker: `[${n ?? "?"}]`,
    parts: [
      { text: `${auth ? auth + ", " : ""}"${title(w)}," ` },
      ...(venue ? [{ text: venue, italic: true }, { text: ", " }] : []),
      { text: `${year(w)}.` },
    ],
    doi,
  };
}

/** Urutan daftar pustaka: IEEE menurut urutan kemunculan, lainnya menurut abjad. */
export function orderWorks(works: Work[], style: CiteStyle, citedIds: string[]) {
  if (style === "ieee") return [...works].sort((a, b) => citedIds.indexOf(a.id) - citedIds.indexOf(b.id));
  return [...works].sort((a, b) => sortKey(a).localeCompare(sortKey(b), "id"));
}

export const referenceText = (r: Reference) =>
  (r.marker ? r.marker + " " : "") + r.parts.map((p) => p.text).join("") + (r.doi ? ` https://doi.org/${r.doi}` : "");
