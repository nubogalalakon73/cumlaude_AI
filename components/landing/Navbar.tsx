import Link from "next/link";
import { ChevronDown, Menu } from "lucide-react";
import { Logo } from "./Logo";

const LINKS = [
  ["Fitur", "/#fitur"],
  ["Mahasiswa", "/mahasiswa"],
  ["Peneliti", "/peneliti"],
  ["Harga", "/harga"],
  ["FAQ", "/#faq"],
] as const;

const MEGA = [
  {
    title: "Alat menulis",
    links: [
      ["Bab I", "Ghost-text yang melanjutkan kalimat", "/#bab-1"],
      ["Bab II", "Sitasi jurnal dari OpenAlex", "/#bab-2"],
      ["Bab III", "Parafrase dan perluas argumen", "/#bab-3"],
      ["Bab IV", "Asisten diskusi naskah", "/#bab-4"],
    ],
  },
  {
    title: "Sumber dan integritas",
    links: [
      ["Pustaka PDF", "Tanya, telusuri, dan review klaim", "/peneliti"],
      ["Gaya sitasi", "APA, Harvard, Chicago, IEEE", "/#integritas"],
      ["Privasi", "Naskah tersimpan di perangkat Anda", "/privasi"],
    ],
  },
] as const;

export function Navbar() {
  return (
    <header data-testid="navbar" className="sticky top-0 z-50 bg-paper/95 backdrop-blur">
      {/* bilah utilitas, ala portal kampus */}
      <div className="hidden bg-primary text-[13px] text-white/90 sm:block">
        <div className="mx-auto flex h-9 max-w-6xl items-center justify-between px-5 sm:px-8">
          <span className="flex items-center gap-5">
            <Link href="/mahasiswa" className="hover:text-white">Mahasiswa</Link>
            <Link href="/peneliti" className="hover:text-white">Dosen</Link>
            <Link href="/peneliti" className="hover:text-white">Peneliti</Link>
          </span>
          <span className="flex items-center gap-5">
            <Link href="/#faq" className="hover:text-white">Bantuan</Link>
            <Link href="/syarat#integritas" className="hover:text-white">Integritas akademik</Link>
            <Link href="/workspace" className="font-semibold text-white underline-offset-4 hover:underline">
              Masuk ruang kerja
            </Link>
          </span>
        </div>
      </div>
      <nav className="border-b border-secondary" aria-label="Navigasi utama">
        <div className="relative mx-auto flex h-[72px] max-w-6xl items-center justify-between px-5 sm:px-8">
          <Link href="/" aria-label="Cumlaude AI, beranda" className="rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
            <Logo motto />
          </Link>
          <ul className="hidden items-center gap-1 text-[15px] font-semibold text-ink md:flex">
            {LINKS.map(([label, href]) =>
              href === "/#fitur" ? (
                <li key={href} className="mega group">
                  <a href={href} aria-haspopup="true" className="flex items-center gap-1 rounded-md px-3.5 py-2 transition-colors hover:bg-mist hover:text-primary group-focus-within:text-primary">
                    {label}
                    <ChevronDown size={15} className="transition-transform group-hover:rotate-180 group-focus-within:rotate-180" />
                  </a>
                  <div data-testid="mega-menu" className="mega-panel absolute inset-x-5 top-full pt-px sm:inset-x-8">
                    <div className="grid grid-cols-[1.3fr_1fr] gap-10 rounded-b-md border border-t-0 border-secondary bg-paper p-8 font-normal shadow-[0_18px_40px_-24px_rgba(7,9,10,0.35)]">
                      {MEGA.map((col) => (
                        <div key={col.title}>
                          <div className="border-b border-secondary pb-2 font-display text-[17px] font-bold text-ink">{col.title}</div>
                          <ul className="mt-2">
                            {col.links.map(([k, v, h]) => (
                              <li key={k}>
                                <a href={h} className="flex items-baseline gap-4 rounded-md px-2 py-2.5 transition-colors hover:bg-accent-soft focus-visible:bg-accent-soft">
                                  <span className="w-24 shrink-0 text-[14px] font-semibold text-primary">{k}</span>
                                  <span className="text-[15px] text-slate-700">{v}</span>
                                </a>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                </li>
              ) : (
                <li key={href}>
                  <a href={href} className="rounded-md px-3.5 py-2 transition-colors hover:bg-mist hover:text-primary">
                    {label}
                  </a>
                </li>
              ),
            )}
          </ul>
          <div className="flex items-center gap-2">
            <Link
              href="/workspace"
              data-testid="cta"
              className="hidden rounded-md bg-primary px-4 py-2.5 text-[14.5px] font-semibold text-white transition-colors hover:bg-primary-dark sm:inline-block"
            >
              Mulai Menulis Gratis
            </Link>
            <details className="relative md:hidden">
              <summary className="list-none rounded-md p-2 text-ink hover:bg-mist [&::-webkit-details-marker]:hidden" aria-label="Buka menu">
                <Menu size={22} />
              </summary>
              <div className="absolute right-0 mt-2 w-60 rounded-md border border-secondary bg-paper p-2 shadow-lg">
                {LINKS.map(([label, href]) => (
                  <a key={href} href={href} className="block rounded px-3 py-2.5 text-[15px] text-ink hover:bg-mist">
                    {label}
                  </a>
                ))}
                <Link href="/workspace" data-testid="cta" className="mt-1 block rounded bg-primary px-3 py-2.5 text-center text-[15px] font-semibold text-white">
                  Mulai Menulis Gratis
                </Link>
              </div>
            </details>
          </div>
        </div>
      </nav>
    </header>
  );
}
