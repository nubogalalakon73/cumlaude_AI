/** Lambang Cumlaude: perisai dengan toga, gaya lambang perguruan tinggi tapi milik Cumlaude sendiri. */
export function Crest({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 46" className={className} aria-hidden="true">
      <path d="M20 1.5 37.5 7v15.5C37.5 33 30 40.6 20 44.5 10 40.6 2.5 33 2.5 22.5V7Z" fill="#1162AC" />
      <path d="M20 5.2 34 9.6v12.9c0 8.4-5.8 14.6-14 18-8.2-3.4-14-9.6-14-18V9.6Z" fill="none" stroke="#C4CFDB" strokeWidth="1" />
      <path d="m20 13.5 11 4.6-11 4.6-11-4.6Z" fill="#FCFCFD" />
      <path d="M13.5 20.2v4.9c0 1.9 2.9 3.5 6.5 3.5s6.5-1.6 6.5-3.5v-4.9L20 22.9Z" fill="#FCFCFD" />
      <path d="M29.6 18.8v6.6" stroke="#819DBB" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="29.6" cy="26.3" r="1.3" fill="#819DBB" />
    </svg>
  );
}

export function Logo({ motto = false }: { motto?: boolean }) {
  return (
    <span className="flex items-center gap-3">
      <Crest />
      <span className="leading-none">
        <span className="block font-display text-[21px] font-bold tracking-tight text-primary">Cumlaude AI</span>
        {motto && <span className="mt-1 block font-display text-[12.5px] italic text-slate-500">Scribere est cogitare</span>}
      </span>
    </span>
  );
}
