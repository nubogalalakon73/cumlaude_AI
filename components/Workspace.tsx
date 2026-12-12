"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { EditorContent, useEditor, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import { TableKit } from "@tiptap/extension-table";
import TextAlign from "@tiptap/extension-text-align";
import Image from "@tiptap/extension-image";
import { Mathematics } from "@tiptap/extension-mathematics";
import "katex/dist/katex.min.css";
import { MathDialog, type MathTarget } from "./MathDialog";
import { imageFromFile } from "@/lib/media";
import { EditorToolbar } from "./EditorToolbar";
import { OutlinePanel } from "./OutlinePanel";
import { ProfileMenu } from "./ProfileMenu";
import { SettingsDialog } from "./SettingsDialog";
import { loadChats, saveChats, threadTitle, type ChatThread } from "@/lib/chats";
import { newId } from "@/lib/storage";
import { DEFAULT_PROFILE, isDark, loadProfile, saveProfile, type Profile } from "@/lib/profile";
import { BookMarked, Download, Library, Settings, Loader2, MessagesSquare, ScanSearch, PanelLeftOpen, PanelRightClose, PanelRightOpen } from "lucide-react";

import { Sidebar } from "./Sidebar";
import { SelectionToolbar } from "./SelectionToolbar";
import { Bibliography } from "./Bibliography";
import { CitationSearch } from "./CitationSearch";
import { ChatPanel } from "./ChatPanel";
import { LibraryPanel } from "./LibraryPanel";
import { SourceViewer, type TraceTarget } from "./SourceViewer";
import { claimBefore } from "@/lib/trace";
import { ReviewPanel } from "./ReviewPanel";
import { reviewDoc, type ClaimReview } from "@/lib/review";
import { exportDocx, exportPdf } from "@/lib/export";
import { itemToWork, listLibrary, readPdf, saveFile, saveItem, type LibraryItem } from "@/lib/library";
import { chunkItem, formatSources, searchChunks } from "@/lib/retrieve";
import { GhostText, getGhost } from "@/lib/ghost-text";
import { CitationNode, collectCitedIds, docText } from "@/lib/citation-node";
import { inText, type CiteStyle } from "@/lib/styles";
import { callAi } from "@/lib/ai-client";
import { createDoc, loadDocs, saveDocs } from "@/lib/storage";
import { outlineToDoc, type OutlineItem } from "@/lib/outline";
import { StartPanel } from "./StartPanel";
import type { ChatMessage, CumlaudeDoc, EditAction, Work } from "@/lib/types";

const AUTOCOMPLETE_DELAY = 1200;
const AUTOCOMPLETE_KEY = "cumlaude.autocomplete";

type Tab = "citations" | "library" | "chat" | "review";

function countWords(text: string) {
  const m = text.trim().match(/\S+/g);
  return m ? m.length : 0;
}

/** Bersihkan saran autocomplete: buang tanda kutip, batasi panjang, atur spasi depan. */
function tidySuggestion(raw: string, before: string) {
  let s = raw.replace(/^[\s"“”'‘’]+|["“”'‘’\s]+$/g, "");
  s = s.replace(/\s+/g, " ");
  const words = s.split(" ");
  if (words.length > 30) s = words.slice(0, 30).join(" ");
  if (!s) return "";
  const last = before.slice(-1);
  const needsSpace = last && !/\s/.test(last) && !/^[.,;:!?)\]]/.test(s);
  return (needsSpace ? " " : "") + s;
}

const EDIT_DONE: Record<EditAction, string> = {
  academic: "Nada diubah menjadi akademik.",
  casual: "Nada diubah menjadi lebih santai.",
  persuasive: "Nada diubah menjadi lebih tegas.",
  "to-en": "Teks diterjemahkan ke bahasa Inggris.",
  "to-id": "Teks diterjemahkan ke bahasa Indonesia.",
  grammar: "Ejaan dan tata bahasa diperbaiki.",
  longer: "Teks diperpanjang.",
  shorter: "Teks diperpendek.",
  simplify: "Bahasa disederhanakan.",
  improve: "Tulisan diperbaiki.",
  summary: "Ringkasan ditambahkan di bawahnya.",
  custom: "Perintah AI diterapkan.",
};

type CiteAttrs = { workId: string; label: string; page: number | null };

/** Sitasi yang ada di rentang dokumen, untuk dikembalikan setelah AI menulis ulang teksnya. */
function citationsIn(editor: Editor, from: number, to: number) {
  const out: CiteAttrs[] = [];
  editor.state.doc.nodesBetween(from, to, (node) => {
    if (node.type.name === "citation" && !out.some((c) => c.label === node.attrs.label)) out.push(node.attrs as CiteAttrs);
  });
  return out;
}

/** Hitung ulang label semua sitasi sesuai gaya (dan nomor urut untuk IEEE). */
function relabelCitations(editor: Editor, sources: Record<string, Work>, style: CiteStyle) {
  const order: string[] = [];
  const tr = editor.state.tr;
  let changed = false;
  editor.state.doc.descendants((node, pos) => {
    if (node.type.name !== "citation") return;
    const id = node.attrs.workId as string;
    if (!order.includes(id)) order.push(id);
    const w = sources[id];
    if (!w) return;
    const label = inText(w, style, { n: order.indexOf(id) + 1, page: node.attrs.page });
    if (label !== node.attrs.label) {
      tr.setNodeMarkup(pos, undefined, { ...node.attrs, label });
      changed = true;
    }
  });
  if (changed) editor.view.dispatch(tr.setMeta("addToHistory", false).setMeta("relabel", true));
}

/** Ubah label sitasi di teks hasil AI kembali menjadi node sitasi, supaya daftar pustaka tetap utuh. */
function restoreCitations(editor: Editor, from: number, to: number, cites: CiteAttrs[]) {
  const type = editor.schema.nodes.citation;
  const entries = cites.map((c) => [c, c.label] as const);
  const hits: { pos: number; len: number; attrs: CiteAttrs; label: string }[] = [];
  editor.state.doc.nodesBetween(from, Math.min(to, editor.state.doc.content.size), (node, pos) => {
    if (!node.isText || !node.text) return;
    for (const [id, label] of entries) {
      let idx = node.text.indexOf(label);
      while (idx !== -1) {
        hits.push({ pos: pos + idx, len: label.length, attrs: id, label });
        idx = node.text.indexOf(label, idx + label.length);
      }
    }
  });
  if (hits.length === 0) return;
  const tr = editor.state.tr;
  hits.sort((a, b) => b.pos - a.pos);
  for (const h of hits) tr.replaceWith(h.pos, h.pos + h.len, type.create(h.attrs));
  editor.view.dispatch(tr);
}

export function Workspace() {
  const [docs, setDocs] = useState<CumlaudeDoc[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [panelOpen, setPanelOpen] = useState(true);
  const [tab, setTab] = useState<Tab>("citations");
  const [autocomplete, setAutocomplete] = useState(true);
  const [suggesting, setSuggesting] = useState(false);
  const [words, setWords] = useState(0);
  const [citedIds, setCitedIds] = useState<string[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [seedQuery, setSeedQuery] = useState<{ text: string; nonce: number } | null>(null);
  const [chats, setChats] = useState<Record<string, ChatThread[]>>({});
  const [activeThread, setActiveThread] = useState<Record<string, string>>({});
  const chatsLoaded = useRef(false);
  const [dismissedStart, setDismissedStart] = useState<Record<string, true>>({});
  const [library, setLibrary] = useState<LibraryItem[]>([]);
  const libraryRef = useRef<LibraryItem[]>([]);
  const [trace, setTrace] = useState<TraceTarget | null>(null);
  const [mathTarget, setMathTarget] = useState<MathTarget | null>(null);
  const threadRef = useRef<Record<string, string | null>>({});
  const [reviews, setReviews] = useState<ClaimReview[]>([]);
  const [exportOpen, setExportOpen] = useState(false);
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);
  const [settingsTab, setSettingsTab] = useState<"profil" | "menulis" | "tampilan" | "data" | null>(null);
  libraryRef.current = library;

  const docsRef = useRef(docs);
  docsRef.current = docs;
  const activeRef = useRef(activeId);
  activeRef.current = activeId;
  const autocompleteRef = useRef(autocomplete);
  autocompleteRef.current = autocomplete;
  const lastSelection = useRef<{ from: number; to: number } | null>(null);
  const loadingDoc = useRef(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const suggestTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const suggestAbort = useRef<AbortController | null>(null);

  const activeDoc = useMemo(() => docs.find((d) => d.id === activeId) ?? null, [docs, activeId]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((t) => (t === msg ? null : t)), 4500);
  }, []);

  const updateDoc = useCallback((id: string, patch: Partial<CumlaudeDoc>) => {
    setDocs((prev) => {
      const next = prev.map((d) => (d.id === id ? { ...d, ...patch, updatedAt: Date.now() } : d));
      saveDocs(next);
      return next;
    });
  }, []);

  /* ---------- Autocomplete ---------- */

  const cancelSuggestion = useCallback(() => {
    if (suggestTimer.current) clearTimeout(suggestTimer.current);
    suggestTimer.current = null;
    suggestAbort.current?.abort();
    suggestAbort.current = null;
    setSuggesting(false);
  }, []);

  const requestSuggestion = useCallback(
    async (editor: Editor) => {
      const { state } = editor;
      const { selection } = state;
      if (!selection.empty || getGhost(state)) return;
      const $pos = selection.$from;
      if (!$pos.parent.isTextblock || $pos.pos !== $pos.end()) return;
      if ($pos.parent.textContent.trim().length < 3) return;

      const pos = $pos.pos;
      const before = docText(state.doc, 0, pos, "\n\n").slice(-500);
      const docAtRequest = state.doc;

      const ctrl = new AbortController();
      suggestAbort.current = ctrl;
      setSuggesting(true);
      try {
        const lib = libraryRef.current;
        const sources = lib.length ? formatSources(lib, searchChunks(lib, before.slice(-400), 3), 3500) : "";
        const raw = await callAi({ mode: "complete", text: before, sources: sources || undefined }, { signal: ctrl.signal });
        if (ctrl.signal.aborted) return;
        if (editor.isDestroyed || editor.state.doc !== docAtRequest || editor.state.selection.from !== pos) return;
        const text = tidySuggestion(raw, before);
        if (text) editor.commands.setGhost(text, pos);
      } catch (e) {
        if ((e as Error).name !== "AbortError") showToast((e as Error).message);
      } finally {
        if (suggestAbort.current === ctrl) {
          suggestAbort.current = null;
          setSuggesting(false);
        }
      }
    },
    [showToast],
  );

  /* ---------- Editor ---------- */

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3] }, link: false }),
      TableKit.configure({ table: { resizable: false } }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Placeholder.configure({
        placeholder: ({ node }) =>
          node.type.name === "heading" ? "Judul bagian" : "Mulai menulis… berhenti sejenak dan Cumlaude akan menawarkan lanjutannya.",
      }),
      GhostText,
      CitationNode,
      Image.configure({
        allowBase64: true,
        HTMLAttributes: { class: "doc-image" },
        resize: { enabled: true, directions: ["bottom-right", "bottom-left"], minWidth: 80, alwaysPreserveAspectRatio: true },
      }),
      Mathematics.configure({
        katexOptions: { throwOnError: false },
        blockOptions: { onClick: (node, pos) => setMathTarget({ latex: node.attrs.latex as string, inline: false, pos }) },
        inlineOptions: { onClick: (node, pos) => setMathTarget({ latex: node.attrs.latex as string, inline: true, pos }) },
      }),
    ],
    editorProps: {
      attributes: {
        class: "cumlaude-prose",
        "data-testid": "editor",
        spellcheck: "true",
      },
      // Klik sitasi dari PDF: buka halaman sumber dan sorot kalimat pendukungnya.
      handleClickOn: (view, pos, node) => {
        const workId = node.type.name === "citation" ? (node.attrs.workId as string | null) : null;
        if (!workId?.startsWith("pdf:")) return false;
        const $pos = view.state.doc.resolve(pos);
        const claim = claimBefore(docText(view.state.doc, $pos.start(), pos, " "));
        setTrace({ itemId: workId.slice(4), claim: claim || undefined, page: (node.attrs.page as number | null) ?? undefined, citePos: pos });
        setPanelOpen(true);
        return false;
      },
    },
    onUpdate: ({ editor: ed, transaction }) => {
      const text = ed.getText();
      setWords(countWords(text));
      setCitedIds(collectCitedIds(ed.state.doc));
      if (loadingDoc.current || !transaction.docChanged) return;

      // IEEE: nomor sitasi mengikuti urutan kemunculan, jadi hitung ulang setiap kali naskah berubah.
      const cur = docsRef.current.find((d) => d.id === activeRef.current);
      if (cur?.style === "ieee" && !transaction.getMeta("relabel")) {
        queueMicrotask(() => relabelCitations(ed, docsRef.current.find((d) => d.id === cur.id)?.sources ?? cur.sources, "ieee"));
      }

      const id = activeRef.current;
      if (id) {
        if (saveTimer.current) clearTimeout(saveTimer.current);
        saveTimer.current = setTimeout(() => updateDoc(id, { content: ed.getJSON() }), 300);
      }

      cancelSuggestion();
      if (autocompleteRef.current && ed.isFocused) {
        suggestTimer.current = setTimeout(() => void requestSuggestion(ed), AUTOCOMPLETE_DELAY);
      }
    },
    onSelectionUpdate: ({ editor: ed }) => {
      const { from, to } = ed.state.selection;
      lastSelection.current = { from, to };
    },
  });

  /* ---------- Muat dokumen ---------- */

  useEffect(() => {
    let loaded = loadDocs();
    if (loaded.length === 0) {
      loaded = [createDoc()];
      saveDocs(loaded);
    }
    setDocs(loaded);
    setActiveId([...loaded].sort((a, b) => b.updatedAt - a.updatedAt)[0].id);
    listLibrary()
      .then(setLibrary)
      .catch(() => {});
    setProfile(loadProfile());
    setChats(loadChats());
    chatsLoaded.current = true;
    const ac = window.localStorage.getItem(AUTOCOMPLETE_KEY);
    if (ac !== null) setAutocomplete(ac === "on");
    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
      setPanelOpen(false);
    }
    setReady(true);
  }, []);

  // Ganti isi editor saat dokumen aktif berganti.
  useEffect(() => {
    if (!editor || !activeId) return;
    const doc = docsRef.current.find((d) => d.id === activeId);
    if (!doc) return;
    cancelSuggestion();
    loadingDoc.current = true;
    editor.commands.setContent(doc.content ?? "", { emitUpdate: true });
    editor.commands.clearGhost();
    loadingDoc.current = false;
    lastSelection.current = null;
    setWords(countWords(editor.getText()));
    setCitedIds(collectCitedIds(editor.state.doc));
  }, [editor, activeId, cancelSuggestion]);

  useEffect(() => {
    if (!autocomplete) {
      cancelSuggestion();
      editor?.commands.clearGhost();
    }
    if (ready) window.localStorage.setItem(AUTOCOMPLETE_KEY, autocomplete ? "on" : "off");
  }, [autocomplete, editor, cancelSuggestion, ready]);

  // Simpan sisa perubahan sebelum tab ditutup.
  useEffect(() => {
    const flush = () => {
      const id = activeRef.current;
      if (editor && id && saveTimer.current) {
        clearTimeout(saveTimer.current);
        saveTimer.current = null;
        const next = docsRef.current.map((d) => (d.id === id ? { ...d, content: editor.getJSON(), updatedAt: Date.now() } : d));
        saveDocs(next);
      }
    };
    window.addEventListener("beforeunload", flush);
    return () => window.removeEventListener("beforeunload", flush);
  }, [editor]);

  /* ---------- Aksi dokumen ---------- */

  const flushPendingSave = () => {
    const id = activeRef.current;
    if (editor && id && saveTimer.current) {
      clearTimeout(saveTimer.current);
      saveTimer.current = null;
      updateDoc(id, { content: editor.getJSON() });
    }
  };

  const handleCreate = () => {
    flushPendingSave();
    const doc = createDoc();
    setDocs((prev) => {
      const next = [doc, ...prev];
      saveDocs(next);
      return next;
    });
    setActiveId(doc.id);
    setTimeout(() => document.querySelector<HTMLTextAreaElement>("[data-testid=doc-title]")?.focus(), 50);
  };

  const handleSelect = (id: string) => {
    if (id === activeId) return;
    flushPendingSave();
    setActiveId(id);
    if (window.innerWidth < 1024) setSidebarOpen(false);
  };

  const handleDelete = (id: string) => {
    if (saveTimer.current && id === activeRef.current) {
      clearTimeout(saveTimer.current);
      saveTimer.current = null;
    }
    setDocs((prev) => {
      let next = prev.filter((d) => d.id !== id);
      if (next.length === 0) next = [createDoc()];
      saveDocs(next);
      if (id === activeRef.current) {
        setActiveId([...next].sort((a, b) => b.updatedAt - a.updatedAt)[0].id);
      }
      return next;
    });
  };

  /* ---------- Panel awal: kerangka dari AI ---------- */

  const applyOutline = (title: string, items: OutlineItem[], style: CiteStyle = "apa") => {
    if (!editor || !activeId) return;
    updateDoc(activeId, { title: title.charAt(0).toUpperCase() + title.slice(1), style });
    editor.commands.setContent(outlineToDoc(items), { emitUpdate: true });
    // Kursor ke paragraf kosong pertama, siap menulis Latar Belakang.
    let target = 1;
    editor.state.doc.descendants((node, pos) => {
      if (target === 1 && node.type.name === "paragraph" && node.content.size === 0) target = pos + 1;
      return target === 1;
    });
    editor.chain().focus().setTextSelection(target).run();
    setDismissedStart((d) => ({ ...d, [activeId]: true }));
  };

  const dismissStart = () => {
    if (!activeId) return;
    setDismissedStart((d) => ({ ...d, [activeId]: true }));
    setTimeout(() => editor?.commands.focus("start"), 30);
  };

  /* ---------- Sitasi ---------- */

  const citeStyle: CiteStyle = activeDoc?.style ?? "apa";

  const changeStyle = (style: CiteStyle) => {
    if (!editor || !activeDoc) return;
    updateDoc(activeDoc.id, { style });
    relabelCitations(editor, activeDoc.sources, style);
  };

  const insertCitation = (work: Work) => {
    if (!editor || !activeDoc) return;
    const label = inText(work, citeStyle, { n: citedIds.includes(work.id) ? citedIds.indexOf(work.id) + 1 : citedIds.length + 1 });
    const size = editor.state.doc.content.size;
    const sel = lastSelection.current;
    let pos = sel ? Math.min(sel.to, size) : size - 1;
    if (pos < 1) pos = 1;
    const $pos = editor.state.doc.resolve(pos);
    if (!$pos.parent.isTextblock) pos = Math.max(1, size - 1);

    const before = docText(editor.state.doc, Math.max(0, pos - 1), pos).slice(-1);
    const after = docText(editor.state.doc, pos, Math.min(size, pos + 1)).slice(0, 1);
    const content: ({ type: "text"; text: string } | { type: "citation"; attrs: { workId: string; label: string; page: null } })[] = [];
    if (before && !/\s/.test(before)) content.push({ type: "text", text: " " });
    content.push({ type: "citation", attrs: { workId: work.id, label, page: null } });
    if (after && /[\p{L}\p{N}]/u.test(after)) content.push({ type: "text", text: " " });

    editor.chain().focus().insertContentAt(pos, content).run();
    const sources = { ...activeDoc.sources, [work.id]: work };
    relabelCitations(editor, sources, citeStyle);
    updateDoc(activeDoc.id, { sources, content: editor.getJSON() });
    let finalLabel = label;
    editor.state.doc.nodesBetween(pos, Math.min(pos + 3, editor.state.doc.content.size), (n) => {
      if (n.type.name === "citation" && n.attrs.workId === work.id) finalLabel = n.attrs.label;
    });
    showToast(`Sitasi ${finalLabel} disisipkan.`);
  };

  const addPageToCitation = (pos: number, page: number) => {
    if (!editor || !activeDoc) return;
    const node = editor.state.doc.nodeAt(pos);
    if (node?.type.name !== "citation") return;
    editor.view.dispatch(editor.state.tr.setNodeMarkup(pos, undefined, { ...node.attrs, page }));
    relabelCitations(editor, activeDoc.sources, citeStyle);
    showToast(`Sitasi diperbarui menjadi ${editor.state.doc.nodeAt(pos)?.attrs.label ?? ""}.`);
  };

  /* ---------- Profil & pengaturan ---------- */

  const changeProfile = (p: Profile) => {
    setProfile(p);
    saveProfile(p);
  };

  // Simpan percakapan (ditunda sedikit agar streaming tidak menulis berulang-ulang).
  useEffect(() => {
    if (!chatsLoaded.current) return;
    const t = setTimeout(() => saveChats(chats), 600);
    return () => clearTimeout(t);
  }, [chats]);

  const attachPdf = async (file: File) => {
    const item = await readPdf(file);
    await saveItem(item);
    await saveFile(item.id, file).catch(() => {});
    setLibrary((prev) => [item, ...prev]);
    return item;
  };

  // Tema gelap hanya berlaku di ruang kerja; dilepas lagi saat keluar.
  useEffect(() => {
    const root = document.documentElement;
    const apply = () => root.classList.toggle("dark", isDark(profile));
    apply();
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", apply);
    return () => {
      mq.removeEventListener("change", apply);
      root.classList.remove("dark");
    };
  }, [profile]);

  const insertImage = async (file: File) => {
    if (!editor) return;
    try {
      const img = await imageFromFile(file);
      editor
        .chain()
        .focus()
        .setImage({ src: img.src, alt: file.name.replace(/\.[^.]+$/, ""), width: Math.min(img.width, 520) })
        .run();
    } catch (e) {
      showToast((e as Error).message || "Gambar tidak bisa dibaca.");
    }
  };

  const saveMath = (latex: string, inline: boolean) => {
    if (!editor || !mathTarget) return;
    const t = mathTarget;
    setMathTarget(null);
    const c = editor.chain().focus();
    if (t.pos != null) {
      // Ganti jenis (sebaris ↔ baris sendiri) = hapus lalu sisipkan di tempat yang sama.
      if (t.inline === inline) {
        (inline ? c.updateInlineMath({ latex, pos: t.pos }) : c.updateBlockMath({ latex, pos: t.pos })).run();
      } else {
        (t.inline ? c.deleteInlineMath({ pos: t.pos }) : c.deleteBlockMath({ pos: t.pos }))
          [inline ? "insertInlineMath" : "insertBlockMath"]({ latex, pos: t.pos })
          .run();
      }
    } else {
      (inline ? c.insertInlineMath({ latex }) : c.insertBlockMath({ latex })).run();
    }
  };

  const deleteMath = () => {
    if (!editor || mathTarget?.pos == null) return;
    const t = mathTarget;
    setMathTarget(null);
    const c = editor.chain().focus();
    (t.inline ? c.deleteInlineMath({ pos: t.pos }) : c.deleteBlockMath({ pos: t.pos })).run();
  };

  const backup = () => {
    const data = { app: "cumlaude", version: 1, exportedAt: new Date().toISOString(), profile, docs: docsRef.current };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `cadangan-cumlaude-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    showToast("Cadangan diunduh.");
  };

  const restore = async (file: File) => {
    try {
      const data = JSON.parse(await file.text()) as { app?: string; docs?: CumlaudeDoc[]; profile?: Profile };
      if (data.app !== "cumlaude" || !Array.isArray(data.docs)) throw new Error();
      // Gabungkan: naskah dengan id sama diganti versi cadangan, sisanya tetap.
      const byId = new Map(docsRef.current.map((d) => [d.id, d]));
      for (const d of data.docs) byId.set(d.id, d);
      const next = [...byId.values()];
      setDocs(next);
      saveDocs(next);
      if (data.profile) changeProfile({ ...DEFAULT_PROFILE, ...data.profile });
      showToast(`${data.docs.length} naskah dipulihkan.`);
      setSettingsTab(null);
    } catch {
      showToast("Berkas cadangan tidak dikenali.");
    }
  };

  const wipe = async () => {
    window.localStorage.clear();
    await new Promise((r) => {
      const req = indexedDB.deleteDatabase("cumlaude");
      req.onsuccess = req.onerror = req.onblocked = () => r(null);
    });
    window.location.reload();
  };

  /* ---------- Review klaim ---------- */

  const runReview = useCallback(() => {
    if (!editor || !activeDoc) return;
    setReviews(reviewDoc(editor.state.doc, activeDoc.sources, libraryRef.current));
  }, [editor, activeDoc]);

  useEffect(() => {
    if (tab !== "review") return;
    const t = setTimeout(runReview, 350);
    return () => clearTimeout(t);
  }, [tab, runReview, words, citedIds, library]);

  const locateClaim = (r: ClaimReview) => {
    if (!editor) return;
    editor.chain().focus().setTextSelection({ from: r.from, to: r.to }).scrollIntoView().run();
  };

  const citeSuggestion = (r: ClaimReview) => {
    if (!editor || !r.suggestion) return;
    const item = library.find((it) => it.id === r.suggestion!.itemId);
    if (!item) return;
    const tail = docText(editor.state.doc, r.from, r.to, " ");
    const pos = /[.!?]$/.test(tail) ? r.to - 1 : r.to;
    lastSelection.current = { from: pos, to: pos };
    insertCitation(itemToWork(item));
  };

  const citeFromSelection = () => {
    if (!editor) return;
    const { from, to } = editor.state.selection;
    const text = docText(editor.state.doc, from, to, " ");
    lastSelection.current = { from: to, to };
    editor.commands.setTextSelection(to);
    setPanelOpen(true);
    setTab("citations");
    setSeedQuery({ text, nonce: Date.now() });
  };

  /* ---------- Parafrase / Perluas ---------- */

  const runRewrite = async (mode: "paraphrase" | "expand" | "edit", action?: EditAction, instruction?: string) => {
    if (!editor || busy || !activeDoc) return;
    const { from, to } = editor.state.selection;
    if (from === to) return;
    const text = docText(editor.state.doc, from, to, "\n");
    const cites = citationsIn(editor, from, to);
    if (citeStyle !== "ieee") {
      for (const w of Object.values(activeDoc.sources)) {
        const label = inText(w, citeStyle);
        if (!cites.some((c) => c.label === label)) cites.push({ workId: w.id, label, page: null });
      }
    }
    const context = docText(editor.state.doc, 0, from, "\n\n");
    const docAtStart = editor.state.doc;
    setBusy(action ?? mode);
    try {
      const result = (await callAi({ mode, text, context, action, instruction })).trim();
      if (!result) throw new Error("AI tidak memberi jawaban. Coba lagi.");
      if (editor.state.doc !== docAtStart) {
        showToast("Naskah berubah saat AI bekerja. Hasil tidak diterapkan.");
        return;
      }
      const paragraphs = result.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
      if (action === "summary") {
        // Ringkasan ditempatkan sebagai paragraf baru setelah blok terpilih, teks asli tetap.
        const $to = editor.state.doc.resolve(to);
        const after = $to.after($to.depth);
        editor.chain().focus().insertContentAt(after, { type: "paragraph", content: [{ type: "text", text: paragraphs.join(" ") }] }).run();
        restoreCitations(editor, after, editor.state.selection.to, cites);
        showToast(EDIT_DONE.summary);
        return;
      }
      const sameBlock = editor.state.doc.resolve(from).sameParent(editor.state.doc.resolve(to));
      if (paragraphs.length > 1 && !sameBlock) {
        editor.chain().focus().insertContentAt({ from, to }, paragraphs.map((p) => ({ type: "paragraph", content: [{ type: "text", text: p }] }))).run();
      } else {
        editor.chain().focus().insertContentAt({ from, to }, { type: "text", text: paragraphs.join(" ") }).run();
      }
      const end = editor.state.selection.to;
      restoreCitations(editor, from, end, cites);
      showToast(action ? EDIT_DONE[action] : mode === "paraphrase" ? "Teks berhasil diparafrasekan." : "Argumen berhasil diperluas.");
    } catch (e) {
      showToast((e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  /* ---------- Render ---------- */

  const citedWorks = activeDoc ? citedIds.map((id) => activeDoc.sources[id]).filter((w): w is Work => Boolean(w)) : [];
  const docThreads = (activeId && chats[activeId]) || [];
  const currentThread = (activeId && docThreads.find((t) => t.id === activeThread[activeId])) || docThreads[0] || null;
  const chatMessages = currentThread?.messages ?? [];
  // Jawaban AI mengalir lewat closure lama; ref ini memastikan semua potongan masuk ke percakapan yang sama.
  if (activeId) threadRef.current[activeId] = currentThread?.id ?? null;
  const setChatMessages = (updater: (prev: ChatMessage[]) => ChatMessage[]) => {
    const id = activeRef.current;
    if (!id) return;
    let threadId = threadRef.current[id];
    if (!threadId) {
      threadId = newId();
      threadRef.current[id] = threadId;
      const tid = threadId;
      setActiveThread((a) => ({ ...a, [id]: tid }));
    }
    const tid = threadId;
    setChats((prev) => {
      const list = prev[id] ?? [];
      const old = list.find((t) => t.id === tid);
      const messages = updater(old?.messages ?? []);
      const thread: ChatThread = { id: tid, title: threadTitle(messages), messages, updatedAt: Date.now() };
      return { ...prev, [id]: [thread, ...list.filter((t) => t.id !== tid)] };
    });
  };
  const newThread = () => {
    if (!activeId) return;
    const id = newId();
    threadRef.current[activeId] = id;
    setChats((prev) => ({ ...prev, [activeId]: [{ id, title: "Percakapan baru", messages: [], updatedAt: Date.now() }, ...(prev[activeId] ?? []).filter((t) => t.messages.length)] }));
    setActiveThread((a) => ({ ...a, [activeId]: id }));
  };
  const deleteThread = (threadId: string) => {
    if (!activeId) return;
    setChats((prev) => ({ ...prev, [activeId]: (prev[activeId] ?? []).filter((t) => t.id !== threadId) }));
  };

  const getSources = (query: string, focusIds: string[] = []) => {
    if (!library.length) return "";
    const q = query + " " + (activeDoc?.title ?? "");
    const focus = library.filter((it) => focusIds.includes(it.id));
    if (!focus.length) return formatSources(library, searchChunks(library, q, 8));
    // File yang dilampirkan di percakapan didahulukan.
    // Pertanyaan umum ("ringkas lampiran ini") tidak cocok dengan kata apa pun: kirim bagian awal berkasnya.
    const hits = searchChunks(focus, q, 6);
    const opening = focus.flatMap((it) => chunkItem(it).slice(0, 4)).filter((c) => !hits.some((h) => h.itemId === c.itemId && h.text === c.text));
    const first = [...hits, ...opening].slice(0, 6);
    const rest = searchChunks(library, q, 6).filter((c) => !first.some((f) => f.itemId === c.itemId && f.page === c.page && f.text === c.text));
    return formatSources(library, [...first, ...rest].slice(0, 9), 11000);
  };

  const getContext = () => {
    const title = activeDoc?.title.trim();
    return (title ? `# ${title}\n\n` : "") + (editor?.getText({ blockSeparator: "\n\n" }) ?? "");
  };

  if (!ready) {
    return <div className="grid h-dvh place-items-center text-sm text-slate-500">Menyiapkan ruang kerja…</div>;
  }

  return (
    <div className="flex h-dvh overflow-hidden bg-paper text-ink">
      {/* Sidebar kiri */}
      {sidebarOpen && (
        <>
          <div className="fixed inset-0 z-30 bg-black/20 lg:hidden" onClick={() => setSidebarOpen(false)} />
          <div className="fixed inset-y-0 left-0 z-40 lg:static lg:z-auto">
            <Sidebar
              docs={docs}
              activeId={activeId}
              onSelect={handleSelect}
              onCreate={handleCreate}
              onDelete={handleDelete}
              onClose={() => setSidebarOpen(false)}
              outline={editor ? <OutlinePanel editor={editor} /> : null}
              profileSlot={
                <ProfileMenu
                  profile={profile}
                  onOpenSettings={(t) => setSettingsTab(t ?? "profil")}
                  onToggleDark={() => changeProfile({ ...profile, theme: isDark(profile) ? "light" : "dark" })}
                />
              }
            />
          </div>
        </>
      )}

      {/* Kanvas tengah */}
      <main className="relative flex min-w-0 flex-1 flex-col">
        <header className="flex h-12 shrink-0 items-center justify-between px-3">
          <div>
            {!sidebarOpen && (
              <button
                data-testid="open-sidebar"
                onClick={() => setSidebarOpen(true)}
                className="rounded-md p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
                aria-label="Buka sidebar"
                title="Buka sidebar"
              >
                <PanelLeftOpen size={18} />
              </button>
            )}
          </div>
          <div className="flex items-center gap-1">
          <div className="relative">
            <button
              data-testid="export-menu"
              onClick={() => setExportOpen((v) => !v)}
              aria-expanded={exportOpen}
              className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[13px] font-medium text-slate-600 transition hover:bg-slate-100 hover:text-ink"
            >
              <Download size={15} /> Unduh
            </button>
            {exportOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setExportOpen(false)} />
                <div className="absolute right-0 z-50 mt-1 w-56 overflow-hidden rounded-xl border border-secondary/70 bg-white p-1 shadow-[0_8px_24px_rgba(7,9,10,0.12)]">
                  {(
                    [
                      ["docx", "Word (.docx)", "Format skripsi: TNR 12, spasi 1,5"],
                      ["pdf", "PDF", "Lewat dialog cetak, pilih Simpan sebagai PDF"],
                    ] as const
                  ).map(([key, label, hint]) => (
                    <button
                      key={key}
                      data-testid={`export-${key}`}
                      onClick={() => {
                        setExportOpen(false);
                        if (!editor || !activeDoc) return;
                        if (key === "docx") {
                          void exportDocx(activeDoc.title, editor.getJSON(), citedWorks, citeStyle, citedIds)
                            .then(() => showToast("Naskah diunduh sebagai Word."))
                            .catch(() => showToast("Gagal membuat berkas Word. Coba lagi."));
                        } else {
                          void exportPdf(activeDoc.title, editor.getHTML(), citedWorks, citeStyle, citedIds);
                        }
                      }}
                      className="block w-full rounded-lg px-3 py-2 text-left hover:bg-mist"
                    >
                      <span className="block text-[13px] font-medium text-ink">{label}</span>
                      <span className="block text-[11.5px] text-slate-500">{hint}</span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
          <button
            data-testid="open-settings"
            onClick={() => setSettingsTab("profil")}
            className="rounded-md p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
            aria-label="Pengaturan"
            title="Pengaturan"
          >
            <Settings size={17} />
          </button>
          <button
            data-testid="toggle-panel"
            onClick={() => setPanelOpen((v) => !v)}
            className="rounded-md p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
            aria-label={panelOpen ? "Tutup panel riset" : "Buka panel riset"}
            title={panelOpen ? "Tutup panel riset" : "Buka panel riset"}
          >
            {panelOpen ? <PanelRightClose size={18} /> : <PanelRightOpen size={18} />}
          </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto" id="canvas-scroll">
          <div className="mx-auto w-full max-w-[760px] px-6 pb-32 pt-6 sm:px-10">
            {activeDoc && !activeDoc.title && words === 0 && !dismissedStart[activeDoc.id] && (
              <StartPanel
                key={activeDoc.id}
                onUse={applyOutline}
                onBlank={dismissStart}
                defaults={{ kind: profile.defaultKind, chapters: profile.defaultChapters, style: profile.defaultStyle, guide: profile.guide }}
              />
            )}
            {activeDoc && (
              <textarea
                data-testid="doc-title"
                rows={1}
                value={activeDoc.title}
                placeholder="Judul naskah"
                onChange={(e) => updateDoc(activeDoc.id, { title: e.target.value.replace(/\n/g, " ") })}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    editor?.commands.focus("start");
                  }
                }}
                ref={(el) => {
                  if (el) {
                    el.style.height = "auto";
                    el.style.height = `${el.scrollHeight}px`;
                  }
                }}
                className="w-full resize-none overflow-hidden border-0 bg-transparent font-display text-[34px] font-semibold leading-tight tracking-tight text-ink outline-none placeholder:text-slate-300 sm:text-[40px]"
              />
            )}
            {editor && (
              <div className="sticky top-0 z-20 -mx-2 mt-3 bg-gradient-to-b from-paper via-paper to-paper/0 px-2 pb-2 pt-1">
                <EditorToolbar editor={editor} onImage={insertImage} onFormula={() => setMathTarget({ latex: "", inline: false })} />
              </div>
            )}
            <div className="mt-2">
              {editor && <SelectionToolbar editor={editor} busy={busy} onParaphrase={() => void runRewrite("paraphrase")} onExpand={() => void runRewrite("expand")} onEdit={(a, ins) => void runRewrite("edit", a, ins)} onCite={citeFromSelection} />}
              <EditorContent editor={editor} />
            </div>
            <Bibliography works={citedWorks} style={citeStyle} citedIds={citedIds} onStyle={changeStyle} />
          </div>
        </div>

        {/* Status bar */}
        <footer className="flex h-10 shrink-0 items-center justify-between border-t border-slate-100 px-4 text-xs text-slate-500">
          <div className="flex items-center gap-3">
            <span data-testid="word-count">{words.toLocaleString("id-ID")} kata</span>
            {suggesting && (
              <span className="flex items-center gap-1.5 text-slate-500" data-testid="suggesting">
                <Loader2 size={12} className="animate-spin" /> Cumlaude sedang menulis…
              </span>
            )}
          </div>
          <button
            data-testid="autocomplete-toggle"
            role="switch"
            aria-checked={autocomplete}
            onClick={() => setAutocomplete((v) => !v)}
            className="flex items-center gap-2 rounded-md px-2 py-1 transition hover:bg-slate-100"
          >
            <span>
              AI Autocomplete: <strong className={autocomplete ? "text-accent" : "text-slate-500"}>{autocomplete ? "ON" : "OFF"}</strong>
            </span>
            <span className={`relative h-4 w-7 rounded-full transition ${autocomplete ? "bg-accent" : "bg-slate-300"}`}>
              <span className={`absolute top-0.5 h-3 w-3 rounded-full bg-white shadow transition-all ${autocomplete ? "left-3.5" : "left-0.5"}`} />
            </span>
          </button>
        </footer>

        {settingsTab && (
          <SettingsDialog
            profile={profile}
            onChange={changeProfile}
            onClose={() => setSettingsTab(null)}
            initialTab={settingsTab}
            docCount={docs.length}
            libraryCount={library.length}
            onBackup={backup}
            onRestore={(f) => void restore(f)}
            onWipe={() => void wipe()}
          />
        )}

        {mathTarget && (
          <MathDialog
            key={mathTarget.pos ?? "new"}
            target={mathTarget}
            onClose={() => setMathTarget(null)}
            onSave={saveMath}
            onDelete={deleteMath}
          />
        )}

        {toast && (
          <div
            data-testid="toast"
            role="status"
            className="pointer-events-none absolute bottom-14 left-1/2 z-50 -translate-x-1/2 rounded-lg bg-ink px-4 py-2 text-[13px] text-white shadow-lg"
          >
            {toast}
          </div>
        )}
      </main>

      {/* Panel kanan */}
      {panelOpen && (
        <>
          <div className="fixed inset-0 z-30 bg-black/20 lg:hidden" onClick={() => setPanelOpen(false)} />
          <aside
            data-testid="right-panel"
            className={`fixed inset-y-0 right-0 z-40 flex ${trace ? "w-[480px]" : "w-[340px]"} max-w-[92vw] shrink-0 flex-col border-l border-secondary/70 bg-mist lg:static lg:z-auto`}
          >
            {trace && (
              <div className="min-h-0 flex-1">
                <SourceViewer
                  key={`${trace.itemId}:${trace.citePos ?? ""}:${trace.claim ?? ""}`}
                  item={library.find((it) => it.id === trace.itemId)}
                  target={trace}
                  onClose={() => setTrace(null)}
                  onAddPage={trace.citePos != null ? (page) => addPageToCitation(trace.citePos!, page) : undefined}
                />
              </div>
            )}
            <div className={trace ? "hidden" : "flex gap-1 border-b border-secondary/70 p-2"} role="tablist">
              {(
                [
                  ["citations", "Sitasi", BookMarked],
                  ["library", "Pustaka", Library],
                  ["chat", "Diskusi AI", MessagesSquare],
                  ["review", "Review", ScanSearch],
                ] as const
              ).map(([key, label, Icon]) => (
                <button
                  key={key}
                  role="tab"
                  data-testid={`tab-${key}`}
                  aria-selected={tab === key}
                  onClick={() => setTab(key)}
                  className={`flex flex-1 items-center justify-center gap-1 whitespace-nowrap rounded-lg px-1 py-2 text-[12.5px] font-medium transition ${
                    tab === key ? "bg-white text-ink shadow-[0_1px_2px_rgba(0,0,0,0.06)] ring-1 ring-secondary/70" : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <Icon size={14} className="shrink-0" /> {label}
                </button>
              ))}
            </div>
            <div className={trace ? "hidden" : "min-h-0 flex-1"}>
              <div className={tab === "citations" ? "h-full" : "hidden"}>
                <CitationSearch onInsert={insertCitation} citedIds={citedIds} seedQuery={seedQuery} style={citeStyle} />
              </div>
              <div className={tab === "library" ? "h-full" : "hidden"}>
                <LibraryPanel
                  items={library}
                  setItems={setLibrary}
                  onInsert={insertCitation}
                  onOpen={(itemId) => setTrace({ itemId })}
                  citedIds={citedIds}
                />
              </div>
              <div className={tab === "review" ? "h-full" : "hidden"}>
                <ReviewPanel
                  reviews={reviews}
                  library={library}
                  onRefresh={runReview}
                  onLocate={locateClaim}
                  onTrace={(r) =>
                    setTrace({
                      itemId: r.workId!.slice(4),
                      claim: r.claim,
                      citePos: r.citePos,
                      page: r.page,
                    })
                  }
                  onCiteSuggestion={citeSuggestion}
                />
              </div>
              <div className={tab === "chat" ? "h-full" : "hidden"}>
                <ChatPanel
                  key={activeId ?? "none"}
                  messages={chatMessages}
                  setMessages={setChatMessages}
                  threads={docThreads}
                  activeThreadId={currentThread?.id ?? null}
                  onNewThread={newThread}
                  onSelectThread={(tid) => activeId && setActiveThread((a) => ({ ...a, [activeId]: tid }))}
                  onDeleteThread={deleteThread}
                  onAttach={attachPdf}
                  getContext={getContext}
                  getSources={getSources}
                  libraryCount={library.length}
                  library={library}
                  onTrace={(t) => setTrace(t)}
                />
              </div>
            </div>
          </aside>
        </>
      )}
    </div>
  );
}
