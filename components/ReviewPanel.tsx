"use client";

import { useState } from "react";
import { BookOpen, CheckCircle2, CircleHelp, FileWarning, Plus, RefreshCw, ScanSearch, TriangleAlert } from "lucide-react";
import type { ClaimReview, ClaimStatus } from "@/lib/review";
import type { LibraryItem } from "@/lib/library";

interface Props {
  reviews: ClaimReview[];
  library: LibraryItem[];
  onRefresh: () => void;
  onLocate: (r: ClaimReview) => void;
  onTrace: (r: ClaimReview) => void;
  onCiteSuggestion: (r: ClaimReview) => void;
}

const META: Record<ClaimStatus, { label: string; tone: string; icon: typeof CheckCircle2; help: string }> = {
  weak: {
    label: "Tidak ditemukan di sumber",
    tone: "text-red-700 bg-red-50 ring-red-200",
    icon: TriangleAlert,
    help: "Kalimat pendukung tidak jelas ada di PDF yang disitasi.",
  },
  missing: {
    label: "PDF sumber hilang",
    tone: "text-red-700 bg-red-50 ring-red-200",
    icon: FileWarning,
    help: "PDF untuk sitasi ini sudah dihapus dari pustaka.",
  },
  uncited: {
    label: "Perlu sitasi",
    tone: "text-amber-800 bg-amber-50 ring-amber-200",
    icon: CircleHelp,
    help: "Kalimat ini memuat data atau temuan, tapi belum bersitasi.",
  },
  unverifiable: {
    label: "Belum bisa dicek",
    tone: "text-slate-600 bg-slate-100 ring-slate-200",
    icon: CircleHelp,
    help: "Sumber online tanpa teks lengkap. Unggah PDF-nya agar bisa dicek.",
  },
  supported: {
    label: "Didukung sumber",
    tone: "text-emerald-700 bg-emerald-50 ring-emerald-200",
    icon: CheckCircle2,
    help: "Kalimat pendukung ditemukan di PDF.",
  },
};

const ORDER: ClaimStatus[] = ["weak", "missing", "uncited", "unverifiable", "supported"];

/** Langkah 5 ala Jenni: tinjau semua klaim di naskah sekaligus. */
export function ReviewPanel({ reviews, library, onRefresh, onLocate, onTrace, onCiteSuggestion }: Props) {
  const [filter, setFilter] = useState<"all" | "todo">("todo");
  const count = (s: ClaimStatus) => reviews.filter((r) => r.status === s).length;
  const todo = reviews.filter((r) => r.status !== "supported").length;
  const shown = [...reviews]
    .filter((r) => filter === "all" || r.status !== "supported")
    .sort((a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status) || a.from - b.from);
  const itemTitle = (id: string) => library.find((it) => it.id === id);

  return (
    <div className="flex h-full flex-col" data-testid="review-panel">
      <div className="border-b border-secondary/70 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="text-[13.5px] font-semibold text-ink">Review klaim</div>
          <button
            onClick={onRefresh}
            data-testid="review-refresh"
            className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[12px] text-slate-500 hover:bg-white hover:text-ink"
          >
            <RefreshCw size={12} /> Periksa ulang
          </button>
        </div>
        <p data-testid="review-summary" className="mt-1 text-[12.5px] leading-relaxed text-slate-600">
          {reviews.length === 0
            ? "Belum ada klaim yang perlu ditinjau."
            : todo === 0
              ? `Semua ${reviews.length} klaim didukung sumber.`
              : `${todo} dari ${reviews.length} klaim perlu dicek.`}
        </p>
        {reviews.length > 0 && (
          <div className="mt-2.5 grid grid-cols-3 gap-1.5 text-center">
            {(
              [
                ["Didukung", count("supported"), "text-emerald-700"],
                ["Bermasalah", count("weak") + count("missing"), "text-red-700"],
                ["Perlu sitasi", count("uncited"), "text-amber-800"],
              ] as const
            ).map(([label, n, tone]) => (
              <div key={label} className="rounded-lg bg-white px-2 py-1.5 ring-1 ring-secondary/70">
                <div className={`text-[17px] font-semibold leading-tight ${tone}`}>{n}</div>
                <div className="text-[11px] text-slate-500">{label}</div>
              </div>
            ))}
          </div>
        )}
        {reviews.length > 0 && (
          <div className="mt-2.5 flex gap-1 text-[12px]">
            {(
              [
                ["todo", `Perlu dicek (${todo})`],
                ["all", `Semua (${reviews.length})`],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                data-testid={`review-filter-${key}`}
                onClick={() => setFilter(key)}
                className={`rounded-full px-2.5 py-0.5 ${filter === key ? "bg-ink text-white" : "text-slate-600 hover:bg-white"}`}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-3 py-3">
        {reviews.length === 0 ? (
          <div className="mt-6 text-center">
            <span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-accent-soft text-accent">
              <ScanSearch size={19} />
            </span>
            <p className="mx-auto mt-3 max-w-[260px] text-xs leading-relaxed text-slate-500">
              Tulis kalimat yang memuat data atau temuan, lalu sitasi dari Pustaka. Cumlaude akan mengecek apakah klaimnya benar ada di PDF.
            </p>
          </div>
        ) : shown.length === 0 ? (
          <p className="mt-6 text-center text-xs text-slate-500">Tidak ada yang perlu dicek. Mantap.</p>
        ) : (
          <ul className="space-y-2">
            {shown.map((r, i) => {
              const m = META[r.status];
              const Icon = m.icon;
              const sug = r.suggestion && itemTitle(r.suggestion.itemId);
              return (
                <li key={`${r.from}-${i}`} data-testid="review-item" data-status={r.status} className="rounded-xl border border-secondary/70 bg-white p-3">
                  <div className="flex items-center gap-1.5">
                    <span className={`inline-flex items-center gap-1 rounded px-1.5 py-px text-[11.5px] font-medium ring-1 ${m.tone}`}>
                      <Icon size={12} /> {m.label}
                    </span>
                    {r.sourceLabel && <span className="truncate text-[11.5px] text-slate-500">{r.sourceLabel}</span>}
                  </div>
                  <button onClick={() => onLocate(r)} data-testid="review-locate" className="mt-1.5 block text-left">
                    <span className="line-clamp-3 text-[13px] leading-relaxed text-slate-700 hover:text-ink">{r.claim}</span>
                  </button>
                  {r.status !== "supported" && <p className="mt-1 text-[11.5px] text-slate-500">{m.help}</p>}
                  {r.evidence && r.status === "supported" && (
                    <p className="mt-1.5 line-clamp-2 border-l-2 border-emerald-300 pl-2 text-[12px] italic text-slate-500">
                      hlm. {r.evidence.page}: {r.evidence.sentence}
                    </p>
                  )}
                  {sug && r.suggestion && (
                    <div className="mt-2 rounded-lg bg-accent-soft/50 p-2 text-[12px] text-slate-700">
                      <span className="font-medium">Tampak didukung oleh</span> {sug.title} (hlm. {r.suggestion.evidence.page})
                    </div>
                  )}
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {sug && (
                      <button
                        data-testid="review-cite"
                        onClick={() => onCiteSuggestion(r)}
                        className="inline-flex items-center gap-1 rounded-md bg-primary px-2.5 py-1 text-[12px] font-semibold text-white hover:bg-primary-dark"
                      >
                        <Plus size={12} /> Sisipkan sitasi
                      </button>
                    )}
                    {r.citePos != null && r.workId?.startsWith("pdf:") && r.status !== "missing" && (
                      <button
                        data-testid="review-trace"
                        onClick={() => onTrace(r)}
                        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[12px] font-medium text-slate-600 ring-1 ring-secondary hover:text-ink"
                      >
                        <BookOpen size={12} /> Buka di PDF
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
