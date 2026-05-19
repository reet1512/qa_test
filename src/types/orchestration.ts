import type { LucideIcon } from "lucide-react";

export type WorkflowStatus = "queued" | "processing" | "complete" | "warning";
export type RiskLevel = "Low" | "Medium" | "High" | "Critical";
export type IssueStatus = "Drafted" | "Ready" | "In validation" | "Blocked";
export type AgentStatus = "active" | "idle" | "validating" | "blocked";

export interface PipelineStage {
  id: string;
  name: string;
  status: WorkflowStatus;
  progress: number;
  icon: LucideIcon;
}

export interface OperationLog {
  id: string;
  level: "success" | "warning" | "info" | "danger";
  message: string;
  timestamp: string;
}

export interface GameplaySystem {
  id: string;
  name: string;
  complexityScore: number;
  riskScore: number;
  qaCoverage: number;
  dependencies: string[];
  recommendedScope: string;
}

export interface QACoveragePlan {
  id: string;
  system: string;
  tests: string[];
  coverage: number;
  priority: RiskLevel;
  estimatedRisk: number;
  agent: string;
}

export interface JiraIssue {
  id: string;
  title: string;
  severity: RiskLevel;
  confidence: number;
  system: string;
  remediation: string;
  agentOwner: string;
  status: IssueStatus;
}

export interface AIAgent {
  id: string;
  name: string;
  activity: string;
  health: number;
  currentTask: string;
  status: AgentStatus;
}

export interface DeploymentReadiness {
  score: number;
  riskLevel: RiskLevel;
  criticalUntestedSystems: number;
  qaCompletion: number;
  blockingIssues: number;
  recommendation: string;
}

export interface OrchestrationSnapshot {
  summary?: string;
  risks?: string[];
  pipeline: PipelineStage[];
  logs: OperationLog[];
  systems: GameplaySystem[];
  coveragePlans: QACoveragePlan[];
  jiraIssues: JiraIssue[];
  agents: AIAgent[];
  deployment: DeploymentReadiness;
}
