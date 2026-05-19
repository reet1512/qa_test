import { orchestrationSnapshot } from "@/features/qa-orchestration/orchestration-data";
import type { OrchestrationSnapshot } from "@/types/orchestration";

export async function getOrchestrationSnapshot(): Promise<OrchestrationSnapshot> {
  return orchestrationSnapshot;
}
