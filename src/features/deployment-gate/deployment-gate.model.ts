import type { DeploymentReadiness } from "@/types/orchestration";

export function canApproveDeployment(readiness: DeploymentReadiness) {
  return readiness.score >= 90 && readiness.blockingIssues === 0;
}
