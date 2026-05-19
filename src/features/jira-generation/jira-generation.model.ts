import type { JiraIssue } from "@/types/orchestration";

export function getReadyIssues(issues: JiraIssue[]) {
  return issues.filter((issue) => issue.status === "Ready" || issue.status === "In validation");
}
