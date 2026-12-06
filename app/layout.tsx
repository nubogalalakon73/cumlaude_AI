import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cumlaude AI — Asisten Penulisan Akademik & Riset Cerdas",
  description:
    "Ruang kerja menulis akademik dengan autocomplete AI, parafrase, sitasi jurnal dari OpenAlex, dan daftar pustaka otomatis.",
  applicationName: "Cumlaude AI",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FFFFFF",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
