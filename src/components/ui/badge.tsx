import type { HTMLAttributes } from "react";

import { cn } from "@/lib/utils";

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: "blue" | "violet" | "green" | "amber" | "red" | "slate";
}

const tones = {
  blue: "border-blue-500/30 bg-blue-500/10 text-blue-200",
  violet: "border-violet-500/30 bg-violet-500/10 text-violet-200",
  green: "border-emerald-500/30 bg-emerald-500/10 text-emerald-200",
  amber: "border-amber-500/30 bg-amber-500/10 text-amber-200",
  red: "border-red-500/30 bg-red-500/10 text-red-200",
  slate: "border-slate-600/60 bg-slate-800/70 text-slate-300"
};

export function Badge({ className, tone = "slate", ...props }: BadgeProps) {
  return (
    <span
      className={cn("inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium", tones[tone], className)}
      {...props}
    />
  );
}
