import type { Metadata } from "next";
import { Workspace } from "@/components/Workspace";

export const metadata: Metadata = {
  title: "Ruang Kerja — Cumlaude AI",
  description: "Tulis naskah akademik dengan autocomplete AI, sitasi jurnal OpenAlex, dan daftar pustaka otomatis.",
};

export default function WorkspacePage() {
  return <Workspace />;
}
