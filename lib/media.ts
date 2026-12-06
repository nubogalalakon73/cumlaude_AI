"use client";

/** Gambar dari perangkat: diperkecil (sisi terpanjang 1400 px) agar naskah tetap ringan di penyimpanan browser. */
export async function imageFromFile(file: File, max = 1400): Promise<{ src: string; width: number; height: number }> {
  if (!file.type.startsWith("image/")) throw new Error("Pilih berkas gambar (JPG, PNG, atau WebP).");
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const width = Math.round(bmp.width * scale);
  const height = Math.round(bmp.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  const png = file.type === "image/png" || file.type === "image/gif";
  if (!png) {
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, width, height);
  }
  ctx.drawImage(bmp, 0, 0, width, height);
  bmp.close();
  // PNG untuk grafik/diagram (tepi tajam), JPEG untuk foto.
  const src = png ? canvas.toDataURL("image/png") : canvas.toDataURL("image/jpeg", 0.85);
  return { src, width, height };
}

const SYMBOLS: Record<string, string> = {
  alpha: "α", beta: "β", gamma: "γ", delta: "δ", epsilon: "ε", varepsilon: "ε", theta: "θ", lambda: "λ", mu: "μ",
  pi: "π", rho: "ρ", sigma: "σ", tau: "τ", phi: "φ", varphi: "φ", chi: "χ", psi: "ψ", omega: "ω", eta: "η", kappa: "κ", nu: "ν", xi: "ξ", zeta: "ζ",
  Gamma: "Γ", Delta: "Δ", Theta: "Θ", Lambda: "Λ", Pi: "Π", Sigma: "Σ", Phi: "Φ", Psi: "Ψ", Omega: "Ω",
  sum: "∑", prod: "∏", int: "∫", infty: "∞", partial: "∂", nabla: "∇", sqrt: "√",
  times: "×", cdot: "·", div: "÷", pm: "±", mp: "∓", leq: "≤", le: "≤", geq: "≥", ge: "≥", neq: "≠", ne: "≠", approx: "≈", equiv: "≡", sim: "∼",
  rightarrow: "→", to: "→", leftarrow: "←", Rightarrow: "⇒", Leftrightarrow: "⇔", in: "∈", notin: "∉", subset: "⊂", cup: "∪", cap: "∩",
  forall: "∀", exists: "∃", ldots: "…", cdots: "⋯", bar: "", hat: "", quad: " ", qquad: "  ",
};

/**
 * LaTeX ke "format linear" yang dipahami editor persamaan Word: misalnya \frac{a}{b} jadi (a)/(b), \alpha jadi α.
 * Di Word, pilih teksnya lalu tekan Alt+= untuk mengubahnya jadi persamaan.
 */
export function latexToLinear(latex: string): string {
  let s = latex.trim();
  for (let i = 0; i < 6; i++) {
    const before = s;
    s = s.replace(/([_^])\{([^{}]*)\}/g, "$1($2)");
    s = s.replace(/\\[dt]?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, "($1)/($2)");
    s = s.replace(/\\sqrt\s*\{([^{}]*)\}/g, "√($1)");
    s = s.replace(/\\(?:text|mathrm|mathbf|mathit|operatorname)\s*\{([^{}]*)\}/g, "$1");
    s = s.replace(/\\(?:bar|overline)\s*\{([^{}]*)\}/g, "$1̄");
    s = s.replace(/\\hat\s*\{([^{}]*)\}/g, "$1̂");
    if (s === before) break;
  }
  s = s.replace(/\\left|\\right/g, "");
  s = s.replace(/\\([A-Za-z]+)/g, (m, name: string) => (name in SYMBOLS ? SYMBOLS[name] : m));
  s = s.replace(/\\[,;!]/g, " ").replace(/\\\\/g, " ");
  return s.replace(/\s+/g, " ").trim();
}
