import type { Metadata, Viewport } from "next";
import { Caladea, Source_Sans_3 } from "next/font/google";
import "./globals.css";

const caladea = Caladea({ subsets: ["latin"], weight: ["400", "700"], style: ["normal", "italic"], variable: "--font-caladea", display: "swap" });
const sourceSans = Source_Sans_3({ subsets: ["latin"], variable: "--font-source", display: "swap" });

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
    <html lang="id" className={`${caladea.variable} ${sourceSans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
