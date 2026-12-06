import type { Work } from "./types";

/** Ambil nama belakang dari nama lengkap. "Budi Santoso Wijaya" -> "Wijaya" */
export function surname(fullName: string) {
  const clean = fullName.trim().replace(/\s+/g, " ");
  if (!clean) return "Anonim";
  if (clean.includes(",")) return clean.split(",")[0].trim();
  const parts = clean.split(" ");
  return parts[parts.length - 1];
}

export function initials(fullName: string) {
  const clean = fullName.trim().replace(/\s+/g, " ");
  const parts = clean.includes(",")
    ? clean.split(",").slice(1).join(" ").trim().split(" ")
    : clean.split(" ").slice(0, -1);
  return parts
    .filter(Boolean)
    .map((p) => `${p[0].toUpperCase()}.`)
    .join(" ");
}

/** Sitasi in-text gaya APA: (Wijaya, 2024), (Wijaya & Lestari, 2024), (Wijaya dkk., 2024) */
export function inTextCitation(work: Work) {
  const year = work.year ?? "t.t.";
  const a = work.authors;
  let who: string;
  if (a.length === 0) who = shortTitle(work.title);
  else if (a.length === 1) who = surname(a[0]);
  else if (a.length === 2) who = `${surname(a[0])} & ${surname(a[1])}`;
  else who = `${surname(a[0])} dkk.`;
  return `(${who}, ${year})`;
}

function shortTitle(title: string) {
  const words = title.split(/\s+/).slice(0, 3).join(" ");
  return `"${words}"`;
}

function apaName(fullName: string) {
  const ini = initials(fullName);
  return ini ? `${surname(fullName)}, ${ini}` : surname(fullName);
}

/** Entri daftar pustaka gaya APA 7 (disederhanakan). */
export function apaReference(work: Work) {
  const a = work.authors.map(apaName);
  let authors: string;
  if (a.length === 0) authors = "";
  else if (a.length === 1) authors = a[0];
  else if (a.length <= 20)
    authors = `${a.slice(0, -1).join(", ")}, & ${a[a.length - 1]}`;
  else authors = `${a.slice(0, 19).join(", ")}, … ${a[a.length - 1]}`;
  const year = `(${work.year ?? "t.t."})`;
  const title = work.title.replace(/\.$/, "");
  return {
    lead: authors ? `${authors} ${year}. ${title}.` : `${title}. ${year}.`,
    venue: work.venue ?? null,
    doi: work.doi ? work.doi.replace(/^https?:\/\/(dx\.)?doi\.org\//, "") : null,
  };
}

export function sortKey(work: Work) {
  return (work.authors[0] ? surname(work.authors[0]) : work.title).toLowerCase();
}

/* ---------- OpenAlex ---------- */

interface OpenAlexWork {
  id: string;
  display_name?: string | null;
  title?: string | null;
  publication_year?: number | null;
  doi?: string | null;
  authorships?: { author?: { display_name?: string | null } }[];
  primary_location?: { source?: { display_name?: string | null } | null } | null;
  abstract_inverted_index?: Record<string, number[]> | null;
}

export function rebuildAbstract(index: Record<string, number[]> | null | undefined) {
  if (!index) return null;
  const words: string[] = [];
  for (const [word, positions] of Object.entries(index)) {
    for (const p of positions) words[p] = word;
  }
  const text = words.filter(Boolean).join(" ").trim();
  return text || null;
}

export function fromOpenAlex(w: OpenAlexWork): Work {
  return {
    id: w.id.replace("https://openalex.org/", ""),
    title: (w.display_name || w.title || "Tanpa judul").trim(),
    authors: (w.authorships ?? [])
      .map((a) => a.author?.display_name?.trim())
      .filter((n): n is string => Boolean(n)),
    year: w.publication_year ?? null,
    venue: w.primary_location?.source?.display_name ?? null,
    doi: w.doi ?? null,
    abstract: rebuildAbstract(w.abstract_inverted_index),
  };
}

export async function searchOpenAlex(query: string, signal?: AbortSignal): Promise<Work[]> {
  const url = new URL("https://api.openalex.org/works");
  url.searchParams.set("search", query);
  url.searchParams.set("per-page", "10");
  url.searchParams.set(
    "select",
    "id,display_name,publication_year,doi,authorships,primary_location,abstract_inverted_index",
  );
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`OpenAlex membalas ${res.status}`);
  const data = (await res.json()) as { results?: OpenAlexWork[] };
  return (data.results ?? []).map(fromOpenAlex);
}
