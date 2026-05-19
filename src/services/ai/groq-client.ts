import { mapLocalAIAnalysisToSnapshot } from "@/services/ai/groq-snapshot-mapper";
import type { OrchestrationSnapshot } from "@/types/orchestration";

interface AnalyzeGddInput {
  file: File;
}

export async function analyzeGddWithLocalAI({ file }: AnalyzeGddInput): Promise<OrchestrationSnapshot> {
  try {
    if (!file) {
      throw new Error("No file provided for analysis");
    }

    console.log(`[LocalAIClient] Starting analysis for file: ${file.name}`);

    const body = new FormData();
    body.append("file", file);

    const response = await fetch("/api/analyze-gdd", {
      method: "POST",
      body
    });

    console.log(`[LocalAIClient] API response status: ${response.status}`);

    let payload: { analysis?: unknown; error?: string } = {};

    try {
      payload = (await response.json()) as { analysis?: unknown; error?: string };
    } catch (parseError) {
      console.error("[LocalAIClient] Failed to parse API response as JSON");
      throw new Error("Invalid API response format");
    }

    if (!response.ok) {
      const errorMsg = payload.error || `HTTP ${response.status}`;
      console.error(`[LocalAIClient] API error: ${errorMsg}`);
      throw new Error(errorMsg);
    }

    if (!payload.analysis) {
      console.warn("[LocalAIClient] API returned success but no analysis data");
      return mapLocalAIAnalysisToSnapshot(null);
    }

    console.log("[LocalAIClient] Successfully received analysis, mapping to snapshot");
    return mapLocalAIAnalysisToSnapshot(payload.analysis);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";
    console.error(`[LocalAIClient] Analysis failed: ${errorMessage}`);
    throw new Error(`GDD analysis failed: ${errorMessage}`);
  }
}
