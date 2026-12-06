"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown, GraduationCap, Home, Moon, PenLine, Settings, UserRound } from "lucide-react";
import { initials, isDark, type Profile } from "@/lib/profile";

interface Props {
  profile: Profile;
  onOpenSettings: (tab?: "profil" | "menulis" | "tampilan" | "data") => void;
  onToggleDark: () => void;
}

/** Profil di pojok kiri atas: nama, kampus, dan pintu ke pengaturan. */
export function ProfileMenu({ profile, onOpenSettings, onToggleDark }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const dark = isDark(profile);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  const ini = initials(profile.name);
  const sub = profile.institution || [profile.level, profile.major].filter(Boolean).join(" · ") || "Cumlaude AI";
  const item = "flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-[13px] text-slate-700 transition hover:bg-mist hover:text-ink";

  return (
    <div ref={ref} className="relative min-w-0 flex-1">
      <button
        data-testid="profile-button"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full min-w-0 items-center gap-2.5 rounded-lg p-1 pr-2 text-left transition hover:bg-slate-200/50"
      >
        <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-[13.5px] font-semibold text-white shadow-sm ${ini ? "bg-primary" : "bg-primary"}`}>
          {ini || <GraduationCap size={17} />}
        </span>
        <span className="min-w-0 flex-1 leading-tight">
          <span data-testid="profile-name-label" className="block truncate font-display text-[14.5px] font-semibold text-ink">
            {profile.name || "Atur profil"}
          </span>
          <span className="block truncate text-[11.5px] text-slate-500">{sub}</span>
        </span>
        <ChevronDown size={15} className={`shrink-0 text-slate-400 transition ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div role="menu" data-testid="profile-menu" className="absolute left-0 top-full z-50 mt-1.5 w-[240px] rounded-xl border border-secondary/80 bg-white p-1.5 shadow-[0_16px_40px_-12px_rgba(7,9,10,0.3)]">
          <button role="menuitem" data-testid="menu-profile" className={item} onClick={() => (setOpen(false), onOpenSettings("profil"))}>
            <UserRound size={15} className="text-slate-400" /> Profil
          </button>
          <button role="menuitem" data-testid="menu-writing" className={item} onClick={() => (setOpen(false), onOpenSettings("menulis"))}>
            <PenLine size={15} className="text-slate-400" /> Kebiasaan menulis
          </button>
          <button role="menuitem" data-testid="menu-settings" className={item} onClick={() => (setOpen(false), onOpenSettings("tampilan"))}>
            <Settings size={15} className="text-slate-400" /> Pengaturan
          </button>
          <button role="menuitemcheckbox" aria-checked={dark} data-testid="menu-dark" className={item} onClick={onToggleDark}>
            <Moon size={15} className="text-slate-400" /> Mode gelap
            <span className={`ml-auto h-4 w-7 rounded-full p-0.5 transition ${dark ? "bg-primary" : "bg-slate-300"}`}>
              <span className={`block h-3 w-3 rounded-full bg-white transition ${dark ? "translate-x-3" : ""}`} />
            </span>
          </button>
          <div className="my-1 h-px bg-secondary/60" />
          <Link role="menuitem" href="/" className={item}>
            <Home size={15} className="text-slate-400" /> Beranda Cumlaude
          </Link>
        </div>
      )}
    </div>
  );
}
