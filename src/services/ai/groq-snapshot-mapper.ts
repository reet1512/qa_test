import type { OrchestrationSnapshot } from "@/types/orchestration";
import { normalizeAnalysisResponse } from "@/utils/normalize-analysis-response";

export function mapLocalAIAnalysisToSnapshot(payload: unknown): OrchestrationSnapshot {
  return normalizeAnalysisResponse(payload);
}
