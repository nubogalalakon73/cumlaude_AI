"use client";

import type { CiteStyle } from "./styles";

/** Profil dan pengaturan pengguna. Belum ada akun, jadi disimpan di browser ini. */
export interface Profile {
  name: string;
  institution: string;
  major: string;
  level: "" | "D3" | "S1" | "S2" | "S3" | "Dosen" | "Peneliti";
  /** Kebiasaan menulis, jadi bawaan panel awal dokumen baru */
  defaultKind: string;
  defaultChapters: number | null;
  defaultStyle: CiteStyle;
  /** Sistematika dari pedoman kampus, disimpan sekali dan dipakai berulang */
  guide: string;
  theme: "light" | "dark" | "system";
}

const KEY = "cumlaude.profile.v1";

export const DEFAULT_PROFILE: Profile = {
  name: "",
  institution: "",
  major: "",
  level: "",
  defaultKind: "Skripsi",
  defaultChapters: null,
  defaultStyle: "apa",
  guide: "",
  theme: "light",
};

export function loadProfile(): Profile {
  if (typeof window === "undefined") return DEFAULT_PROFILE;
  try {
    return { ...DEFAULT_PROFILE, ...(JSON.parse(window.localStorage.getItem(KEY) ?? "{}") as Partial<Profile>) };
  } catch {
    return DEFAULT_PROFILE;
  }
}

export function saveProfile(p: Profile) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    /* penyimpanan penuh: abaikan */
  }
}

export function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "";
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase();
}

/** Ringkasan studi untuk konteks AI. Nama tidak ikut dikirim. */
export function studyContext(p: Profile) {
  const bits = [p.level, p.major, p.institution].filter(Boolean);
  return bits.length ? bits.join(", ") : "";
}

export function isDark(p: Profile) {
  if (p.theme === "dark") return true;
  if (p.theme === "system" && typeof window !== "undefined") return window.matchMedia("(prefers-color-scheme: dark)").matches;
  return false;
}
