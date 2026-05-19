import type { AIAgent } from "@/types/orchestration";

export function getActiveAgentCount(agents: AIAgent[]) {
  return agents.filter((agent) => agent.status === "active" || agent.status === "validating").length;
}
