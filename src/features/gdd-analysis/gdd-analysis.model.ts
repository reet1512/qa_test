import type { GameplaySystem } from "@/types/orchestration";

export function getHighRiskSystems(systems: GameplaySystem[]) {
  return systems.filter((system) => system.riskScore >= 70);
}

export function getAverageCoverage(systems: GameplaySystem[]) {
  const total = systems.reduce((sum, system) => sum + system.qaCoverage, 0);
  return Math.round(total / systems.length);
}
