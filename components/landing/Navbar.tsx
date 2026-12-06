import Link from "next/link";
import { Menu } from "lucide-react";
import { Logo } from "./Logo";

const LINKS = [
  ["Fitur", "#fitur"],
  ["Cara Kerja", "#cara-kerja"],
  ["Harga", "#harga"],
  ["FAQ", "#faq"],
] as const;

export function Navbar() {
  return (
    <header data-testid="navbar" className="sticky top-0 z-50 bg-paper/95 backdrop-blur">
      {/* bilah utilitas, ala portal kampus */}
      <div className="hidden bg-primary text-[13px] text-white/90 sm:block">
        <div className="mx-auto flex h-9 max-w-6xl items-center justify-between px-5 sm:px-8">
          <span>Ruang kerja menulis untuk mahasiswa, dosen, dan peneliti</span>
          <span className="flex items-center gap-5">
            <a href="#faq" className="hover:text-white">Bantuan</a>
            <Link href="/workspace" className="font-semibold text-white underline-offset-4 hover:underline">
              Masuk ruang kerja
            </Link>
          </span>
        </div>
      </div>
      <nav className="border-b border-secondary" aria-label="Navigasi utama">
        <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between px-5 sm:px-8">
          <Link href="/" aria-label="Cumlaude AI, beranda" className="rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
            <Logo motto />
          </Link>
          <ul className="hidden items-center gap-1 text-[15px] font-semibold text-ink md:flex">
            {LINKS.map(([label, href]) => (
              <li key={href}>
                <a href={href} className="rounded-md px-3.5 py-2 transition-colors hover:bg-mist hover:text-primary">
                  {label}
                </a>
              </li>
            ))}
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
