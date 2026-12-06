import type { JSONContent } from "@tiptap/react";

export interface Work {
  id: string;
  title: string;
  authors: string[];
  year: number | null;
  venue: string | null;
  doi: string | null;
  abstract: string | null;
}

export interface CumlaudeDoc {
  id: string;
  title: string;
  content: JSONContent | null;
  /** Metadata karya yang pernah disitasi, dikunci dengan Work.id */
  sources: Record<string, Work>;
  /** Gaya sitasi naskah; kosong = APA 7 */
  style?: import("./styles").CiteStyle;
  updatedAt: number;
}

export type AiMode = "complete" | "paraphrase" | "expand" | "chat" | "outline" | "edit";

/** Aksi sunting AI untuk teks yang diblok. */
export type EditAction =
  | "academic"
  | "casual"
  | "persuasive"
  | "to-en"
  | "to-id"
  | "grammar"
  | "longer"
  | "shorter"
  | "simplify"
  | "improve"
  | "summary"
  | "custom";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}
