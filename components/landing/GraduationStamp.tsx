"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Stempel kelulusan "LULUS — Predikat Cum Laude".
 * Tinta emas dengan tekstur karet (feTurbulence), dicap sekali saat masuk layar.
 */
export function GraduationStamp() {
  const ref = useRef<HTMLDivElement>(null);
  const [stamped, setStamped] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!("IntersectionObserver" in window)) {
      setStamped(true);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setStamped(true);
          io.disconnect();
        }
      },
      { threshold: 0.45 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const ink = "#f6d98a";

  return (
    <div ref={ref} data-testid="grad-stamp" className="relative mx-auto aspect-square w-full max-w-[300px]">
      {/* bekas tinta yang menyebar di kertas */}
      <div
        className={`grad-splash absolute inset-[6%] rounded-full ${stamped ? "is-on" : ""}`}
        style={{ background: "radial-gradient(circle, rgba(246,217,138,0.28) 0%, rgba(246,217,138,0) 70%)" }}
        aria-hidden="true"
      />
      <svg
        viewBox="0 0 300 300"
        role="img"
        aria-label="Stempel: Lulus, predikat Cum Laude"
        className={`grad-stamp relative h-full w-full ${stamped ? "is-on" : ""}`}
      >
        <defs>
          <filter id="rubber" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="noise" />
            <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.4 1.75" result="holes" />
            <feComposite in="SourceGraphic" in2="holes" operator="in" result="inked" />
            <feTurbulence type="turbulence" baseFrequency="0.035" numOctaves="1" seed="3" result="warp" />
            <feDisplacementMap in="inked" in2="warp" scale="2.2" />
          </filter>
          <path id="ring-top" d="M 46 150 A 104 104 0 0 1 254 150" />
          <path id="ring-bottom" d="M 42 150 A 108 108 0 0 0 258 150" />
        </defs>

        <g filter="url(#rubber)" fill="none" stroke={ink} transform="rotate(-12 150 150)">
          <circle cx="150" cy="150" r="138" strokeWidth="6" />
          <circle cx="150" cy="150" r="126" strokeWidth="1.6" />
          <circle cx="150" cy="150" r="82" strokeWidth="1.6" />

          <text fill={ink} stroke="none" fontFamily="var(--font-display)" fontWeight="800" fontSize="15" letterSpacing="3">
            <textPath href="#ring-top" startOffset="50%" textAnchor="middle">PREDIKAT CUM LAUDE</textPath>
          </text>
          <text fill={ink} stroke="none" fontFamily="var(--font-display)" fontWeight="700" fontSize="12" letterSpacing="3">
            <textPath href="#ring-bottom" startOffset="50%" textAnchor="middle">CUMLAUDE AI · 2026</textPath>
          </text>

          {/* bintang pemisah di kiri dan kanan cincin */}
          {[-1, 1].map((d) => (
            <path
              key={d}
              fill={ink}
              stroke="none"
              transform={`translate(${150 + d * 113} 150) scale(0.9)`}
              d="M0 -7 L2 -2 L7 -2 L3 1.2 L4.6 6.5 L0 3.4 L-4.6 6.5 L-3 1.2 L-7 -2 L-2 -2 Z"
            />
          ))}

          {/* pita tengah */}
          <rect x="54" y="124" width="192" height="52" rx="3" fill={ink} stroke="none" />
          <text x="150" y="163" textAnchor="middle" fill="#0d4f8b" stroke="none" fontFamily="var(--font-display)" fontWeight="900" fontSize="36" letterSpacing="8">
            LULUS
          </text>
          <text x="150" y="112" textAnchor="middle" fill={ink} stroke="none" fontFamily="var(--font-brand)" fontStyle="italic" fontWeight="600" fontSize="22">
            Cum Laude
          </text>
          <text x="150" y="203" textAnchor="middle" fill={ink} stroke="none" fontFamily="var(--font-display)" fontWeight="700" fontSize="12" letterSpacing="3">
            IPK 3,91
          </text>
        </g>
      </svg>
    </div>
  );
}
