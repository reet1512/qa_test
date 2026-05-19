import {
  Boxes,
  ClipboardCheck,
  FileSearch,
  GitPullRequestCreate,
  Radar,
  Rocket
} from "lucide-react";

import type {
  AIAgent,
  AgentStatus,
  DeploymentReadiness,
  GameplaySystem,
  IssueStatus,
  JiraIssue,
  OperationLog,
  OrchestrationSnapshot,
  PipelineStage,
  QACoveragePlan,
  RiskLevel,
  WorkflowStatus
} from "@/types/orchestration";

const stageIcons = [FileSearch, Boxes, ClipboardCheck, GitPullRequestCreate, Radar, Rocket];
const riskLevels: RiskLevel[] = ["Low", "Medium", "High", "Critical"];
const issueStatuses: IssueStatus[] = ["Drafted", "Ready", "In validation", "Blocked"];
const agentStatuses: AgentStatus[] = ["active", "idle", "validating", "blocked"];
const workflowStatuses: WorkflowStatus[] = ["queued", "processing", "complete", "warning"];
const logLevels: OperationLog["level"][] = ["success", "warning", "info", "danger"];

import { normalizeAnalysisResponse as robustNormalize } from "./normalizeAnalysisResponse";

export function normalizeAnalysisResponse(input: unknown): OrchestrationSnapshot {
  return robustNormalize(input);
}

export function normalizeOperationLogs(input: unknown): OperationLog[] {
  const logs = asArray(input)
    .map((item, index) => {
      const log = asRecord(item);

      if (!log) {
        return null;
      }

      return {
        id: asString(log.id, `generated-log-${index}`),
        level: asEnum(log.level, logLevels, "info"),
        message: asString(log.message, "Processing..."),
        timestamp: asString(log.timestamp, timestamp(index))
      };
    })
    .filter(isOperationLog);

  return logs.length > 0
    ? logs
    : [{ id: "generated-log-empty", level: "info", message: "Waiting for AI operations...", timestamp: timestamp(0) }];
}

export function normalizePipeline(input: unknown): PipelineStage[] {
  const normalized = asArray(input)
    .map((item, index) => {
      const stage = asRecord(item);

      if (!stage) {
        return null;
      }

      return {
        id: asString(stage.id, `stage-${index}`),
        name: asString(stage.name, defaultPipeline[index]?.name ?? "Workflow Stage"),
        status: asEnum(stage.status, workflowStatuses, defaultPipeline[index]?.status ?? "queued"),
        progress: asNumber(stage.progress, defaultPipeline[index]?.progress ?? 0),
        icon: stageIcons[index] ?? Radar
      };
    })
    .filter(isPipelineStage);

  return normalized.length > 0 ? normalized : defaultPipeline;
}

function normalizeSystems(input: unknown): GameplaySystem[] {
  return asArray(input)
    .map((item, index) => {
      const system = asRecord(item);

      if (!system) {
        return null;
      }

      return {
        id: asString(system.id, `generated-system-${index}`),
        name: asString(system.name, "Gameplay System"),
        complexityScore: asNumber(system.complexityScore, 50),
        riskScore: asNumber(system.riskScore, 50),
        qaCoverage: asNumber(system.qaCoverage, 0),
        dependencies: asStringArray(system.dependencies),
        recommendedScope: asString(system.recommendedScope, "Manual QA scope review recommended.")
      };
    })
    .filter(isGameplaySystem);
}

function normalizeCoveragePlans(input: unknown): QACoveragePlan[] {
  return asArray(input)
    .map((item, index) => {
      const plan = asRecord(item);

      if (!plan) {
        return null;
      }

      return {
        id: asString(plan.id, `generated-coverage-${index}`),
        system: asString(plan.system, "Gameplay System"),
        tests: asStringArray(plan.tests, ["Exploratory validation pass"]),
        coverage: asNumber(plan.coverage, 0),
        priority: asEnum(plan.priority, riskLevels, "Medium"),
        estimatedRisk: asNumber(plan.estimatedRisk, 50),
        agent: asString(plan.agent, "Gameplay Agent")
      };
    })
    .filter(isCoveragePlan);
}

function normalizeJiraIssues(input: unknown): JiraIssue[] {
  return asArray(input)
    .map((item, index) => {
      const issue = asRecord(item);

      if (!issue) {
        return null;
      }

      return {
        id: asString(issue.id, `GAME-${String(index + 1).padStart(3, "0")}`),
        title: asString(issue.title, "Review generated QA finding"),
        severity: asEnum(issue.severity, riskLevels, "Medium"),
        confidence: asNumber(issue.confidence, 0),
        system: asString(issue.system, "Gameplay System"),
        remediation: asString(issue.remediation, "Validate this finding with a targeted QA pass."),
        agentOwner: asString(issue.agentOwner, "Regression Agent"),
        status: asEnum(issue.status, issueStatuses, "Drafted")
      };
    })
    .filter(isJiraIssue);
}

function normalizeAgents(input: unknown): AIAgent[] {
  return asArray(input)
    .map((item, index) => {
      const agent = asRecord(item);

      if (!agent) {
        return null;
      }

      return {
        id: asString(agent.id, `generated-agent-${index}`),
        name: asString(agent.name, "QA Agent"),
        activity: asString(agent.activity, "Standing by"),
        health: asNumber(agent.health, 75),
        currentTask: asString(agent.currentTask, "Waiting for orchestration input"),
        status: asEnum(agent.status, agentStatuses, "idle")
      };
    })
    .filter(isAgent);
}

function normalizeDeployment(input: unknown): DeploymentReadiness {
  const deployment = asRecord(input);

  return {
    score: asNumber(deployment?.score, 0),
    riskLevel: asEnum(deployment?.riskLevel, riskLevels, "Medium"),
    criticalUntestedSystems: asNumber(deployment?.criticalUntestedSystems, 0),
    qaCompletion: asNumber(deployment?.qaCompletion, 0),
    blockingIssues: asNumber(deployment?.blockingIssues, 0),
    recommendation: asString(deployment?.recommendation, "Upload a GDD to begin deployment readiness analysis.")
  };
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
}

function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value.filter((item) => item !== null && item !== undefined) : [];
}

function asString(value: unknown, fallback: string): string {
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : fallback;
}

function asStringArray(value: unknown, fallback: string[] = []): string[] {
  const items = asArray(value)
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter(Boolean);

  return items.length > 0 ? items : fallback;
}

function asNumber(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) ? Math.min(100, Math.max(0, Math.round(value))) : fallback;
}

function asEnum<T extends string>(value: unknown, allowed: readonly T[], fallback: T): T {
  return typeof value === "string" && allowed.includes(value as T) ? (value as T) : fallback;
}

function timestamp(offset: number) {
  return new Date(Date.now() + offset * 1000).toLocaleTimeString("en-US", {
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  });
}

function isOperationLog(value: OperationLog | null): value is OperationLog {
  return Boolean(value?.id && value.message && value.timestamp && logLevels.includes(value.level));
}

function isPipelineStage(value: PipelineStage | null): value is PipelineStage {
  return Boolean(value?.id && value.name && workflowStatuses.includes(value.status));
}

function isGameplaySystem(value: GameplaySystem | null): value is GameplaySystem {
  return Boolean(value?.id && value.name);
}

function isCoveragePlan(value: QACoveragePlan | null): value is QACoveragePlan {
  return Boolean(value?.id && value.system);
}

function isJiraIssue(value: JiraIssue | null): value is JiraIssue {
  return Boolean(value?.id && value.title);
}

function isAgent(value: AIAgent | null): value is AIAgent {
  return Boolean(value?.id && value.name);
}

const defaultPipeline: PipelineStage[] = [
  { id: "ingestion", name: "Document Ingestion", status: "queued", progress: 0, icon: FileSearch },
  { id: "extraction", name: "Gameplay Extraction", status: "queued", progress: 0, icon: Boxes },
  { id: "coverage", name: "QA Coverage Generation", status: "queued", progress: 0, icon: ClipboardCheck },
  { id: "jira", name: "Jira Task Generation", status: "queued", progress: 0, icon: GitPullRequestCreate },
  { id: "risk", name: "Risk Analysis", status: "queued", progress: 0, icon: Radar },
  { id: "deployment", name: "Deployment Readiness", status: "queued", progress: 0, icon: Rocket }
];
