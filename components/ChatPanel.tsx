"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, Loader2, MessageSquareText, Square } from "lucide-react";
import type { ChatMessage } from "@/lib/types";
import { callAi } from "@/lib/ai-client";
import type { LibraryItem } from "@/lib/library";
import { surname } from "@/lib/citation";
import type { TraceTarget } from "./SourceViewer";

interface Props {
  messages: ChatMessage[];
  setMessages: (updater: (prev: ChatMessage[]) => ChatMessage[]) => void;
  getContext: () => string;
  /** Potongan pustaka PDF yang relevan dengan pertanyaan, atau "" bila pustaka kosong. */
  getSources?: (query: string) => string;
  libraryCount?: number;
  library?: LibraryItem[];
  /** Buka PDF sumber di halaman yang dirujuk jawaban AI */
  onTrace?: (t: TraceTarget) => void;
}

// "(Wijaya, 2024, hlm. 2)" atau "Wijaya (2024, hlm. 2)" / "Wijaya dkk. (2024, hlm. 2)"
const REF =
  /\(([^()]{2,80}?),\s*((?:19|20)\d\d|t\.t\.),\s*hlm\.\s*(\d+)\)|([\p{Lu}][\p{L}'’-]+)(?:\s+(?:dkk\.|et al\.|&\s*[\p{Lu}][\p{L}'’-]+))?\s*\(((?:19|20)\d\d|t\.t\.),\s*hlm\.\s*(\d+)\)/gu;

function findItem(library: LibraryItem[], who: string, year: string) {
  const name = who.split(/[\s,&]/)[0].toLowerCase();
  const matches = library.filter((it) =>
    it.authors.split(";").some((a) => surname(a).toLowerCase() === name) || it.title.toLowerCase().startsWith(who.toLowerCase().replace(/"/g, "")),
  );
  return matches.find((it) => String(it.year ?? "t.t.") === year) ?? matches[0];
}

/** Kalimat jawaban yang memuat rujukan, tanpa rujukannya: itu klaim yang ditelusuri. */
function sentenceAround(text: string, at: number, len: number) {
  const startCut = Math.max(text.lastIndexOf(". ", at), text.lastIndexOf("\n", at));
  const endDot = text.indexOf(". ", at + len);
  const end = endDot < 0 ? text.length : endDot + 1;
  return (text.slice(startCut + 1, at) + text.slice(at + len, end)).replace(/\s+/g, " ").trim();
}

function withRefs(text: string, library: LibraryItem[], onTrace?: (t: TraceTarget) => void) {
  if (!onTrace || library.length === 0) return text;
  const out: React.ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(REF)) {
    const who = m[1] ?? m[4];
    const year = m[2] ?? m[5];
    const page = Number(m[3] ?? m[6]);
    const item = findItem(library, who, year);
    if (!item) continue;
    const at = m.index ?? 0;
    out.push(text.slice(last, at));
    out.push(
      <button
        key={at}
        type="button"
        data-testid="chat-trace"
        title="Buka halaman ini di PDF"
        onClick={() => onTrace({ itemId: item.id, page, claim: sentenceAround(text, at, m[0].length) })}
        className="rounded bg-accent-soft/70 px-0.5 font-medium text-primary underline decoration-primary/30 underline-offset-2 hover:bg-accent-soft"
      >
        {m[0]}
      </button>,
    );
    last = at + m[0].length;
  }
  if (!out.length) return text;
  out.push(text.slice(last));
  return out;
}

const SUGGESTIONS = ["Buatkan kerangka tulisan ini", "Periksa alur argumen saya", "Ringkas naskah ini dalam 3 poin"];

export function ChatPanel({ messages, setMessages, getContext, getSources, libraryCount = 0, library = [], onTrace }: Props) {
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [messages]);

  async function send(text: string) {
    const content = text.trim();
    if (!content || busy) return;
    setError(null);
    setInput("");
    const history: ChatMessage[] = [...messages, { role: "user", content }];
    setMessages(() => [...history, { role: "assistant", content: "" }]);
    setBusy(true);
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    try {
      await callAi(
        { mode: "chat", messages: history, context: getContext(), sources: getSources?.(content) || undefined },
        {
          signal: ctrl.signal,
          onChunk: (full) =>
            setMessages((prev) => {
              const next = [...prev];
              next[next.length - 1] = { role: "assistant", content: full };
              return next;
            }),
        },
      );
    } catch (e) {
      if ((e as Error).name !== "AbortError") {
        setError((e as Error).message);
        setMessages((prev) => (prev[prev.length - 1]?.content ? prev : prev.slice(0, -1)));
      }
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 overflow-y-auto px-4 py-4" data-testid="chat-log">
        {messages.length === 0 ? (
          <div className="mt-6 text-center">
            <span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-accent-soft text-accent">
              <MessageSquareText size={19} />
            </span>
            <p className="mt-3 text-sm font-medium text-slate-700">Diskusikan naskah Anda</p>
            <p className="mx-auto mt-1 max-w-[250px] text-xs leading-relaxed text-slate-500">
              Cumlaude membaca naskah yang sedang dibuka, jadi Anda bisa langsung bertanya.
            </p>
            <div className="mt-4 flex flex-col gap-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  data-testid="chat-suggestion"
                  onClick={() => void send(s)}
                  className="rounded-lg border border-secondary/70 bg-white px-3 py-2 text-left text-[13px] text-slate-700 transition hover:border-accent/40 hover:bg-accent-soft/40"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <ul className="space-y-3">
            {messages.map((m, i) => (
              <li key={i} className={m.role === "user" ? "flex justify-end" : ""}>
                <div
                  data-testid={m.role === "user" ? "chat-user" : "chat-assistant"}
                  className={
                    m.role === "user"
                      ? "max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-ink px-3.5 py-2 text-[13.5px] leading-relaxed text-white"
                      : "whitespace-pre-wrap text-[13.5px] leading-relaxed text-slate-700"
                  }
                >
                  {(m.role === "assistant" && m.content ? withRefs(m.content, library, onTrace) : m.content) || (
                    <span className="inline-flex items-center gap-2 text-slate-400">
                      <Loader2 size={13} className="animate-spin" /> Cumlaude sedang berpikir…
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
        {error && <p className="mt-3 rounded-lg bg-red-50 p-3 text-xs text-red-700" data-testid="chat-error">{error}</p>}
        <div ref={bottomRef} />
      </div>
      <form
        className="border-t border-secondary/70 p-3"
        onSubmit={(e) => {
          e.preventDefault();
          void send(input);
        }}
      >
        {libraryCount > 0 && (
          <p data-testid="chat-library-hint" className="mb-2 px-1 text-[11.5px] text-slate-500">
            Menjawab dari naskah + {libraryCount} PDF di pustaka, lengkap dengan halaman rujukan.
          </p>
        )}
        <div className="flex items-end gap-2 rounded-xl border border-secondary/70 bg-white p-1.5 focus-within:border-accent/50 focus-within:ring-4 focus-within:ring-accent/10">
          <textarea
            data-testid="chat-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void send(input);
              }
            }}
            rows={1}
            placeholder={libraryCount > 0 ? "Tanya tentang naskah atau PDF Anda…" : "Tanya tentang naskah Anda…"}
            className="max-h-32 min-h-[36px] flex-1 resize-none bg-transparent px-2 py-2 text-sm text-slate-800 outline-none placeholder:text-slate-400"
          />
          {busy ? (
            <button
              type="button"
              onClick={() => abortRef.current?.abort()}
              className="grid h-9 w-9 place-items-center rounded-lg bg-slate-200 text-slate-700"
              aria-label="Hentikan"
            >
              <Square size={13} />
            </button>
          ) : (
            <button
              type="submit"
              data-testid="chat-send"
              disabled={!input.trim()}
              className="grid h-9 w-9 place-items-center rounded-lg bg-ink text-white transition disabled:opacity-30"
              aria-label="Kirim"
            >
              <ArrowUp size={16} />
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
