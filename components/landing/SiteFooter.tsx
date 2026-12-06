import Link from "next/link";
import { Logo } from "./Logo";

const COLS: [string, [string, string][]][] = [
  ["Produk", [["Fitur", "/#fitur"], ["Harga", "/harga"], ["Ruang kerja", "/workspace"]]],
  ["Untuk siapa", [["Mahasiswa", "/mahasiswa"], ["Peneliti dan dosen", "/peneliti"], ["Pertanyaan umum", "/#faq"]]],
  ["Legal", [["Kebijakan Privasi", "/privasi"], ["Syarat Layanan", "/syarat"], ["Sumber rujukan OpenAlex", "https://openalex.org"]]],
];

/** Footer gaya institusi, dipakai semua halaman pemasaran. */
export function SiteFooter() {
  return (
    <footer data-testid="footer" className="bg-ink text-white/75">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <div className="[&_span]:text-white!">
            <Logo motto />
          </div>
          <p className="mt-5 max-w-xs text-[15px] leading-relaxed">Ruang kerja menulis akademik dan riset untuk mahasiswa, dosen, dan peneliti Indonesia.</p>
        </div>
        {COLS.map(([title, links]) => (
          <div key={title}>
            <h4 className="text-[15px] font-semibold text-white">{title}</h4>
            <ul className="mt-4 space-y-2.5 text-[15px]">
              {links.map(([l, h]) => (
                <li key={l}>
                  {h.startsWith("http") ? (
                    <a href={h} target="_blank" rel="noreferrer" className="transition-colors hover:text-white">
                      {l}
                    </a>
                  ) : (
                    <Link href={h} className="transition-colors hover:text-white">
                      {l}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-white/15">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-6 text-[14px] sm:px-8">
          <span>© 2026 Cumlaude AI</span>
          <span className="font-brand italic">Scribere est cogitare. Menulis adalah berpikir.</span>
        </div>
      </div>
    </footer>
  );
}
