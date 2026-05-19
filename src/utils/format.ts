import type { RiskLevel } from "@/types/orchestration";

export function riskTone(level: RiskLevel) {
  if (level === "Critical") return "text-red-300 border-red-500/30 bg-red-500/10";
  if (level === "High") return "text-amber-300 border-amber-500/30 bg-amber-500/10";
  if (level === "Medium") return "text-blue-300 border-blue-500/30 bg-blue-500/10";
  return "text-emerald-300 border-emerald-500/30 bg-emerald-500/10";
}

export function percent(value: number) {
  return `${Math.round(value)}%`;
}
