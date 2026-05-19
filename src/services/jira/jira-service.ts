import type { JiraIssue } from "@/types/orchestration";

export function formatJiraPayload(issue: JiraIssue) {
  return {
    key: issue.id,
    summary: issue.title,
    priority: issue.severity,
    labels: ["ai-generated", "game-qa", issue.system.toLowerCase().replaceAll(" ", "-")],
    assignee: issue.agentOwner
  };
}
