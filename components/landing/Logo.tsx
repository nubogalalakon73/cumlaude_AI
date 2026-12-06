import { GraduationCap } from "lucide-react";

export function Logo({ size = "md" }: { size?: "md" | "lg" }) {
  const box = size === "lg" ? "h-10 w-10" : "h-8 w-8";
  return (
    <span className="flex items-center gap-2.5">
      <span className={`grid ${box} place-items-center rounded-lg bg-primary text-white shadow-sm shadow-primary/30`}>
        <GraduationCap size={size === "lg" ? 20 : 17} strokeWidth={2} />
      </span>
      <span className="font-display text-[19px] font-semibold tracking-tight text-primary">Cumlaude AI</span>
    </span>
  );
}
