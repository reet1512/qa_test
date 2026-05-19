"use client";

import { useMemo, useState } from "react";

import type { OrchestrationSnapshot } from "@/types/orchestration";
import { normalizeAnalysisResponse } from "@/utils/normalize-analysis-response";

export function useOrchestrationStore() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState<string>("");
  const [uploadLabel, setUploadLabel] = useState("No document ingested");
  const [snapshot, setNormalizedSnapshot] = useState<OrchestrationSnapshot>(() => normalizeAnalysisResponse(null));
  const [hasData, setHasData] = useState(false);

  function setSnapshot(nextSnapshot: unknown) {
    if (nextSnapshot) {
      const normalized = normalizeAnalysisResponse(nextSnapshot);
      console.log("[useOrchestrationStore] Setting normalized snapshot:", normalized);
      setNormalizedSnapshot(normalized);
      setHasData(true);
    } else {
      const normalized = normalizeAnalysisResponse(null);
      console.log("[useOrchestrationStore] Resetting to null snapshot:", normalized);
      setNormalizedSnapshot(normalized);
      setHasData(false);
    }
  }

  return useMemo(
    () => ({
      snapshot,
      setSnapshot,
      isProcessing,
      setIsProcessing,
      processingStep,
      setProcessingStep,
      uploadLabel,
      setUploadLabel,
      hasData,
      setHasData
    }),
    [isProcessing, processingStep, snapshot, uploadLabel, hasData]
  );
}
