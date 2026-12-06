"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Monitor, Moon, Sun, Trash2, Upload, X } from "lucide-react";
import { initials, type Profile } from "@/lib/profile";
import { STYLE_OPTIONS } from "@/lib/styles";

const KINDS = ["Skripsi", "Tesis", "Disertasi", "Artikel jurnal", "Makalah", "Esai"];
const LEVELS: Profile["level"][] = ["D3", "S1", "S2", "S3", "Dosen", "Peneliti"];
const TABS = [
  ["profil", "Profil"],
  ["menulis", "Kebiasaan menulis"],
  ["tampilan", "Tampilan"],
  ["data", "Data"],
] as const;
type TabKey = (typeof TABS)[number][0];

interface Props {
  profile: Profile;
  onChange: (p: Profile) => void;
  onClose: () => void;
  initialTab?: TabKey;
  docCount: number;
  libraryCount: number;
  onBackup: () => void;
  onRestore: (file: File) => void;
  onWipe: () => void;
}

const field =
  "mt-1 w-full rounded-lg border border-secondary bg-white px-3 py-2 text-[14px] text-ink outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/15";
const label = "block text-[12.5px] font-semibold text-slate-600";

function Pills<T extends string | number | null>({
  value,
  options,
  onPick,
  testid,
}: {
  value: T;
  options: [T, string][];
  onPick: (v: T) => void;
  testid?: string;
}) {
  return (
    <div className="mt-1.5 flex flex-wrap gap-1.5">
      {options.map(([v, l]) => (
        <button
          key={String(v)}
          type="button"
          data-testid={testid ? `${testid}-${v ?? "auto"}` : undefined}
          aria-pressed={value === v}
          onClick={() => onPick(v)}
          className={`rounded-full border px-3 py-1 text-[13px] font-medium transition ${
            value === v ? "border-primary bg-primary text-white" : "border-secondary text-slate-600 hover:border-primary hover:text-primary"
          }`}
        >
          {l}
        </button>
      ))}
    </div>
  );
}

/** Pengaturan: profil studi, kebiasaan menulis, tema, dan data lokal. */
export function SettingsDialog({ profile, onChange, onClose, initialTab = "profil", docCount, libraryCount, onBackup, onRestore, onWipe }: Props) {
  const [tab, setTab] = useState<TabKey>(initialTab);
  const [confirmWipe, setConfirmWipe] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const set = <K extends keyof Profile>(k: K, v: Profile[K]) => onChange({ ...profile, [k]: v });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-black/30 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Pengaturan"
        data-testid="settings"
        className="flex max-h-[88dvh] w-full max-w-[760px] flex-col overflow-hidden rounded-2xl bg-white shadow-[0_30px_80px_-20px_rgba(7,9,10,0.45)] sm:flex-row"
      >
        <nav className="flex shrink-0 gap-1 overflow-x-auto border-b border-secondary/70 bg-mist p-2 sm:w-[200px] sm:flex-col sm:border-b-0 sm:border-r sm:p-3">
          <div className="hidden px-2 pb-3 pt-1 font-display text-[16px] font-semibold text-ink sm:block">Pengaturan</div>
          {TABS.map(([k, l]) => (
            <button
              key={k}
              data-testid={`settings-tab-${k}`}
              onClick={() => setTab(k)}
              className={`shrink-0 rounded-lg px-3 py-2 text-left text-[13.5px] font-medium transition ${
                tab === k ? "bg-white text-ink shadow-[0_1px_2px_rgba(0,0,0,0.06)] ring-1 ring-secondary/70" : "text-slate-600 hover:text-ink"
              }`}
            >
              {l}
            </button>
          ))}
        </nav>

        <div className="relative min-h-0 flex-1 overflow-y-auto p-6">
          <button onClick={onClose} data-testid="settings-close" aria-label="Tutup pengaturan" className="absolute right-4 top-4 rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-ink">
            <X size={18} />
          </button>

          {tab === "profil" && (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <span className="grid h-12 w-12 place-items-center rounded-full bg-primary text-[17px] font-semibold text-white">{initials(profile.name) || "?"}</span>
                <div>
                  <h2 className="font-display text-[18px] font-semibold text-ink">Profil</h2>
                  <p className="text-[12.5px] text-slate-500">Membantu AI menyesuaikan saran dengan jenjang dan bidang Anda.</p>
                </div>
              </div>
              <label className={label}>
                Nama
                <input data-testid="profile-name" value={profile.name} onChange={(e) => set("name", e.target.value)} placeholder="Nama lengkap" className={field} />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className={label}>
                  Kampus atau lembaga
                  <input data-testid="profile-institution" value={profile.institution} onChange={(e) => set("institution", e.target.value)} placeholder="Universitas …" className={field} />
                </label>
                <label className={label}>
                  Program studi atau bidang
                  <input data-testid="profile-major" value={profile.major} onChange={(e) => set("major", e.target.value)} placeholder="Ilmu Komunikasi" className={field} />
                </label>
              </div>
              <div>
                <span className={label}>Jenjang</span>
                <Pills testid="profile-level" value={profile.level} options={LEVELS.map((l) => [l, l] as [Profile["level"], string])} onPick={(v) => set("level", profile.level === v ? "" : v)} />
              </div>
              <p className="rounded-lg bg-mist p-3 text-[12px] leading-relaxed text-slate-500">
                Tersimpan di browser ini. Saat memakai fitur AI, hanya jenjang, program studi, dan kampus yang ikut dikirim sebagai konteks. Nama tidak dikirim.
              </p>
            </div>
          )}

          {tab === "menulis" && (
            <div className="space-y-5">
              <div>
                <h2 className="font-display text-[18px] font-semibold text-ink">Kebiasaan menulis</h2>
                <p className="text-[12.5px] text-slate-500">Jadi pilihan bawaan setiap kali membuat dokumen baru.</p>
              </div>
              <div>
                <span className={label}>Jenis naskah</span>
                <Pills testid="pref-kind" value={profile.defaultKind} options={KINDS.map((k) => [k, k] as [string, string])} onPick={(v) => set("defaultKind", v)} />
              </div>
              <div>
                <span className={label}>Jumlah bab</span>
                <Pills
                  testid="pref-chapters"
                  value={profile.defaultChapters}
                  options={[
                    [null, "Otomatis"],
                    [4, "4 bab"],
                    [5, "5 bab"],
                    [6, "6 bab"],
                  ]}
                  onPick={(v) => set("defaultChapters", v)}
                />
              </div>
              <div>
                <span className={label}>Gaya sitasi</span>
                <Pills testid="pref-style" value={profile.defaultStyle} options={STYLE_OPTIONS.map((o) => [o.id, o.label] as [typeof o.id, string])} onPick={(v) => set("defaultStyle", v)} />
              </div>
              <label className={label}>
                Sistematika dari pedoman kampus
                <textarea
                  data-testid="pref-guide"
                  rows={6}
                  value={profile.guide}
                  onChange={(e) => set("guide", e.target.value)}
                  placeholder={"BAB I PENDAHULUAN: Latar Belakang, Rumusan Masalah, Tujuan\nBAB II KAJIAN PUSTAKA\nBAB III METODE PENELITIAN\n…"}
                  className={`${field} font-mono text-[12.5px] leading-relaxed`}
                />
                <span className="mt-1 block text-[11.5px] font-normal text-slate-500">Tempel sekali di sini, kerangka dokumen baru selalu mengikutinya.</span>
              </label>
            </div>
          )}

          {tab === "tampilan" && (
            <div className="space-y-4">
              <h2 className="font-display text-[18px] font-semibold text-ink">Tampilan</h2>
              <div className="grid gap-3 sm:grid-cols-3">
                {(
                  [
                    ["light", "Terang", Sun],
                    ["dark", "Gelap", Moon],
                    ["system", "Ikuti perangkat", Monitor],
                  ] as const
                ).map(([k, l, Icon]) => (
                  <button
                    key={k}
                    data-testid={`theme-${k}`}
                    aria-pressed={profile.theme === k}
                    onClick={() => set("theme", k)}
                    className={`flex flex-col items-center gap-2 rounded-xl border p-4 text-[13.5px] font-medium transition ${
                      profile.theme === k ? "border-primary bg-accent-soft text-primary" : "border-secondary text-slate-600 hover:border-primary"
                    }`}
                  >
                    <Icon size={20} />
                    {l}
                  </button>
                ))}
              </div>
            </div>
          )}

          {tab === "data" && (
            <div className="space-y-5">
              <div>
                <h2 className="font-display text-[18px] font-semibold text-ink">Data di browser ini</h2>
                <p className="text-[12.5px] text-slate-500">
                  {docCount} naskah dan {libraryCount} PDF tersimpan di perangkat ini. Belum ada akun, jadi simpan cadangan secara berkala.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button data-testid="backup" onClick={onBackup} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-[13.5px] font-semibold text-white hover:bg-primary-dark">
                  <Download size={15} /> Unduh cadangan naskah
                </button>
                <button onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-2 rounded-lg border border-secondary px-4 py-2 text-[13.5px] font-semibold text-ink hover:border-primary">
                  <Upload size={15} /> Pulihkan dari cadangan
                </button>
                <input
                  ref={fileRef}
                  data-testid="restore-input"
                  type="file"
                  accept="application/json,.json"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) onRestore(f);
                    e.target.value = "";
                  }}
                />
              </div>
              <p className="text-[12px] text-slate-500">Cadangan berisi naskah, sitasi, dan profil (.json). PDF tidak ikut karena ukurannya besar.</p>
              <div className="rounded-xl border border-red-200 bg-red-50/60 p-4">
                <div className="text-[13.5px] font-semibold text-red-800">Hapus semua data</div>
                <p className="mt-1 text-[12.5px] text-red-700">Menghapus semua naskah, PDF, dan profil dari browser ini. Tidak bisa dibatalkan.</p>
                {confirmWipe ? (
                  <div className="mt-3 flex gap-2">
                    <button data-testid="wipe-confirm" onClick={onWipe} className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-[13px] font-semibold text-white hover:bg-red-700">
                      <Trash2 size={14} /> Ya, hapus semuanya
                    </button>
                    <button onClick={() => setConfirmWipe(false)} className="rounded-lg px-3 py-1.5 text-[13px] text-slate-600 hover:bg-white">
                      Batal
                    </button>
                  </div>
                ) : (
                  <button data-testid="wipe" onClick={() => setConfirmWipe(true)} className="mt-3 rounded-lg border border-red-300 px-3 py-1.5 text-[13px] font-semibold text-red-700 hover:bg-white">
                    Hapus semua data…
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
