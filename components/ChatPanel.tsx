"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, FileText, History, Loader2, MessageSquareText, Paperclip, Plus, Square, Trash2, X } from "lucide-react";
import type { ChatThread } from "@/lib/chats";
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
  getSources?: (query: string, focusIds?: string[]) => string;
  threads?: ChatThread[];
  activeThreadId?: string | null;
  onNewThread?: () => void;
  onSelectThread?: (id: string) => void;
  onDeleteThread?: (id: string) => void;
  /** Lampirkan PDF: masuk pustaka, lalu jadi sumber utama pertanyaan berikutnya */
  onAttach?: (file: File) => Promise<LibraryItem>;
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

function ago(t: number) {
  const m = Math.round((Date.now() - t) / 60000);
  if (m < 1) return "baru saja";
  if (m < 60) return `${m} mnt lalu`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} jam lalu`;
  return new Date(t).toLocaleDateString("id-ID", { day: "numeric", month: "short" });
}

export function ChatPanel({
  messages,
  setMessages,
  getContext,
  getSources,
  libraryCount = 0,
  library = [],
  onTrace,
  threads = [],
  activeThreadId = null,
  onNewThread,
  onSelectThread,
  onDeleteThread,
  onAttach,
}: Props) {
  const [input, setInput] = useState("");
  const [showHistory, setShowHistory] = useState(false);
  const [useDoc, setUseDoc] = useState(true);
  const [attached, setAttached] = useState<LibraryItem[]>([]);
  const [attaching, setAttaching] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function attach(file: File) {
    if (!onAttach) return;
    setError(null);
    setAttaching(true);
    try {
      const item = await onAttach(file);
      setAttached((a) => [...a.filter((x) => x.id !== item.id), item]);
    } catch {
      setError("Berkas ini tidak bisa dibaca. Lampirkan PDF yang berisi teks (bukan hasil pindai).");
    } finally {
      setAttaching(false);
    }
  }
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
        {
          mode: "chat",
          messages: history,
          context: useDoc ? getContext() : "",
          sources: getSources?.(content, attached.map((a) => a.id)) || undefined,
        },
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
    <div className="relative flex h-full flex-col">
      <div className="flex items-center gap-1 border-b border-secondary/70 px-3 py-1.5">
        <p className="min-w-0 flex-1 truncate text-[12.5px] font-medium text-slate-600" data-testid="chat-title">
          {threads.find((t) => t.id === activeThreadId)?.title ?? "Percakapan baru"}
        </p>
        <button
          type="button"
          data-testid="chat-history"
          onClick={() => setShowHistory((v) => !v)}
          aria-expanded={showHistory}
          title="Riwayat percakapan"
          className={`inline-flex h-8 items-center gap-1 rounded-lg px-2 text-[12px] transition hover:bg-canvas ${showHistory ? "bg-canvas text-primary" : "text-slate-500"}`}
        >
          <History size={14} />
          {threads.length > 0 && <span>{threads.length}</span>}
        </button>
        <button
          type="button"
          data-testid="chat-new"
          onClick={() => {
            onNewThread?.();
            setAttached([]);
            setShowHistory(false);
          }}
          disabled={busy}
          title="Chat baru"
          className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-[12px] font-medium text-primary transition hover:bg-accent-soft/60 disabled:opacity-40"
        >
          <Plus size={14} /> Chat baru
        </button>
      </div>
      {showHistory && (
        <div className="absolute inset-x-0 top-[45px] bottom-0 z-10 overflow-y-auto bg-white px-3 py-3" data-testid="chat-history-list">
          <p className="mb-2 px-1 text-[12px] font-medium text-slate-500">Percakapan untuk naskah ini</p>
          {threads.length === 0 ? (
            <p className="px-1 py-6 text-center text-[13px] text-slate-500">Belum ada percakapan. Ketik pertanyaan pertama Anda di bawah.</p>
          ) : (
            <ul className="space-y-1">
              {threads.map((t) => (
                <li key={t.id} className="group flex items-center gap-1">
                  <button
                    type="button"
                    data-testid="chat-thread"
                    onClick={() => {
                      onSelectThread?.(t.id);
                      setShowHistory(false);
                    }}
                    className={`min-w-0 flex-1 rounded-lg px-2.5 py-2 text-left transition hover:bg-canvas ${t.id === activeThreadId ? "bg-accent-soft/50" : ""}`}
                  >
                    <span className="block truncate text-[13px] text-slate-800">{t.title}</span>
                    <span className="block text-[11px] text-slate-400">
                      {t.messages.filter((m) => m.role === "user").length} pertanyaan, {ago(t.updatedAt)}
                    </span>
                  </button>
                  <button
                    type="button"
                    data-testid="chat-thread-delete"
                    onClick={() => onDeleteThread?.(t.id)}
                    title="Hapus percakapan"
                    className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 opacity-0 transition hover:bg-red-50 hover:text-red-600 focus:opacity-100 group-hover:opacity-100"
                  >
                    <Trash2 size={13} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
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
        <div className="mb-2 flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            data-testid="chat-use-doc"
            aria-pressed={useDoc}
            onClick={() => setUseDoc((v) => !v)}
            title={useDoc ? "AI membaca naskah yang dibuka. Klik untuk mematikan." : "AI tidak membaca naskah. Klik untuk menyalakan."}
            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11.5px] transition ${
              useDoc ? "border-primary/30 bg-accent-soft/60 text-primary" : "border-secondary/70 text-slate-400 line-through"
            }`}
          >
            <FileText size={11} /> Naskah ini
          </button>
          {attached.map((a) => (
            <span
              key={a.id}
              data-testid="chat-attached"
              className="inline-flex max-w-[200px] items-center gap-1 rounded-full border border-secondary/70 bg-white px-2 py-0.5 text-[11.5px] text-slate-600"
            >
              <Paperclip size={11} className="shrink-0" />
              <span className="truncate">{a.title}</span>
              <button
                type="button"
                aria-label={`Lepas ${a.title}`}
                onClick={() => setAttached((x) => x.filter((y) => y.id !== a.id))}
                className="shrink-0 text-slate-400 hover:text-slate-700"
              >
                <X size={11} />
              </button>
            </span>
          ))}
          {attaching && (
            <span className="inline-flex items-center gap-1 text-[11.5px] text-slate-500">
              <Loader2 size={11} className="animate-spin" /> Membaca PDF…
            </span>
          )}
        </div>
        <div className="flex items-end gap-2 rounded-xl border border-secondary/70 bg-white p-1.5 focus-within:border-accent/50 focus-within:ring-4 focus-within:ring-accent/10">
          {onAttach && (
            <>
              <button
                type="button"
                data-testid="chat-attach"
                onClick={() => fileRef.current?.click()}
                disabled={attaching}
                title="Lampirkan PDF"
                aria-label="Lampirkan PDF"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-slate-500 transition hover:bg-canvas hover:text-primary disabled:opacity-40"
              >
                <Paperclip size={16} />
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="application/pdf,.pdf"
                hidden
                data-testid="chat-attach-input"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  e.target.value = "";
                  if (f) void attach(f);
                }}
              />
            </>
          )}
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
            placeholder={libraryCount > 0 ? "Tanya naskah atau PDF…" : "Tanya tentang naskah…"}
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
