import type { AgentStatus, IssueStatus, RiskLevel } from "@/types/orchestration";

export interface GroqPipelineStage {
  id: string;
  name: string;
  status: "queued" | "processing" | "complete" | "warning";
  progress: number;
}

export interface GroqOperationLog {
  level: "success" | "warning" | "info" | "danger";
  message: string;
}

export interface GroqGameplaySystem {
  id: string;
  name: string;
  complexityScore: number;
  riskScore: number;
  qaCoverage: number;
  dependencies: string[];
  recommendedScope: string;
}

export interface GroqCoveragePlan {
  id: string;
  system: string;
  tests: string[];
  coverage: number;
  priority: RiskLevel;
  estimatedRisk: number;
  agent: string;
}

export interface GroqJiraIssue {
  id: string;
  title: string;
  severity: RiskLevel;
  confidence: number;
  system: string;
  remediation: string;
  agentOwner: string;
  status: IssueStatus;
}

export interface GroqAgent {
  id: string;
  name: string;
  activity: string;
  health: number;
  currentTask: string;
  status: AgentStatus;
}

export interface GroqDeploymentReadiness {
  score: number;
  riskLevel: RiskLevel;
  criticalUntestedSystems: number;
  qaCompletion: number;
  blockingIssues: number;
  recommendation: string;
}

export interface GroqAnalysisPayload {
  pipeline: GroqPipelineStage[];
  logs: GroqOperationLog[];
  systems: GroqGameplaySystem[];
  coveragePlans: GroqCoveragePlan[];
  jiraIssues: GroqJiraIssue[];
  agents: GroqAgent[];
  deployment: GroqDeploymentReadiness;
}
