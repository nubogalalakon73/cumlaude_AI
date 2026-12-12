import Link from "next/link";
import type { ReactNode } from "react";
import { Navbar } from "./Navbar";
import { SiteFooter } from "./SiteFooter";

export const btnPrimary =
  "inline-flex items-center justify-center rounded-md bg-primary px-6 py-3.5 text-[16px] font-semibold text-white transition-colors hover:bg-primary-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";
export const btnQuiet =
  "inline-flex items-center justify-center rounded-md border border-secondary bg-paper px-6 py-3.5 text-[16px] font-semibold text-ink transition-colors hover:border-highlight hover:bg-mist";

/** Kerangka halaman pemasaran: navbar, kepala halaman, isi, footer. */
export function PageShell({
  eyebrow,
  title,
  lead,
  children,
  cta = true,
  testid,
}: {
  eyebrow?: string;
  title: string;
  lead?: string;
  children: ReactNode;
  cta?: boolean;
  testid?: string;
}) {
  return (
    <div className="bg-canvas text-ink" data-testid={testid}>
      <Navbar />
      <main>
        <section className="border-b border-secondary bg-paper">
          <div className="mx-auto max-w-6xl px-5 pb-14 pt-14 sm:px-8 sm:pt-20">
            {eyebrow && <p className="font-brand text-[17px] italic text-primary">{eyebrow}</p>}
            <h1 className="mt-2 max-w-3xl font-display text-[34px] font-bold leading-[1.1] text-ink [overflow-wrap:break-word] hyphens-auto sm:text-[50px]">{title}</h1>
            {lead && <p className="mt-5 max-w-2xl font-display text-[18px] leading-relaxed text-slate-600">{lead}</p>}
            {cta && (
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/workspace" data-testid="cta" className={btnPrimary}>
                  Mulai Menulis Gratis
                </Link>
                <Link href="/harga" className={btnQuiet}>
                  Lihat harga
                </Link>
              </div>
            )}
          </div>
        </section>
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}

/** Penutup biru dengan satu ajakan. */
export function ClosingCta({ title, body }: { title: string; body: string }) {
  return (
    <section className="bg-primary">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6 px-5 py-14 sm:px-8">
        <div>
          <h2 className="font-display text-[28px] font-bold leading-tight text-white sm:text-[34px]">{title}</h2>
          <p className="mt-2 max-w-[36em] text-[16px] leading-relaxed text-white/85">{body}</p>
        </div>
        <Link href="/workspace" data-testid="cta" className="rounded-md bg-paper px-7 py-3.5 text-[16px] font-semibold text-primary transition-colors hover:bg-accent-soft">
          Mulai Menulis Gratis
        </Link>
      </div>
    </section>
  );
}
