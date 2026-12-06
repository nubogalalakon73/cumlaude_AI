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
    <header data-testid="navbar" className="sticky top-0 z-50 border-b border-secondary/60 bg-paper/85 backdrop-blur-md">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8" aria-label="Navigasi utama">
        <Link href="/" aria-label="Cumlaude AI, beranda">
          <Logo />
        </Link>
        <ul className="hidden items-center gap-8 text-[14.5px] font-medium text-slate-600 md:flex">
          {LINKS.map(([label, href]) => (
            <li key={href}>
              <a href={href} className="transition hover:text-primary">
                {label}
              </a>
            </li>
          ))}
        </ul>
        <div className="flex items-center gap-2">
          <Link
            href="/workspace"
            data-testid="cta"
            className="hidden rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-primary/25 transition hover:bg-primary-dark sm:inline-block"
          >
            Mulai Menulis Gratis
          </Link>
          <details className="group relative md:hidden">
            <summary className="list-none rounded-md p-2 text-slate-600 hover:bg-mist [&::-webkit-details-marker]:hidden" aria-label="Buka menu">
              <Menu size={20} />
            </summary>
            <div className="absolute right-0 mt-2 w-56 rounded-xl border border-secondary/70 bg-paper p-2 shadow-xl">
              {LINKS.map(([label, href]) => (
                <a key={href} href={href} className="block rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-mist">
                  {label}
                </a>
              ))}
              <Link href="/workspace" data-testid="cta" className="mt-1 block rounded-lg bg-primary px-3 py-2 text-center text-sm font-semibold text-white">
                Mulai Menulis Gratis
              </Link>
            </div>
          </details>
        </div>
      </nav>
    </header>
  );
}
