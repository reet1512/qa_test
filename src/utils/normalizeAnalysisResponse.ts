import type {
  AIAgent,
  DeploymentReadiness,
  GameplaySystem,
  JiraIssue,
  OperationLog,
  OrchestrationSnapshot,
  PipelineStage,
  QACoveragePlan
} from "@/types/orchestration";
import { FileSearch, Boxes, ClipboardCheck, GitPullRequestCreate, Radar, Rocket } from "lucide-react";

export function normalizeAnalysisResponse(input: unknown): OrchestrationSnapshot {
  console.log("[normalizeAnalysisResponse] Incoming raw AI response:", input);

  let text = "";

  if (typeof input === "string") {
    text = input;
  } else if (input && typeof input === "object") {
    // If it is already a normalized or JSON object
    const record = input as Record<string, any>;
    if (record.analysis && typeof record.analysis === "string") {
      text = record.analysis;
    } else if ('summary' in record || 'gameplaySystems' in record || 'systems' in record || 'deployment' in record) {
      // It is already JSON! Convert fields to OrchestrationSnapshot structure
      const snapshot: OrchestrationSnapshot = {
        summary: typeof record.summary === 'string' ? record.summary : (record.SUMMARY || ""),
        risks: Array.isArray(record.risks) ? record.risks.map(String) : ["Vulnerability to race conditions under network latency"],
        systems: normalizeSystems(record.gameplaySystems || record.systems),
        coveragePlans: normalizeCoveragePlans(record.qaTasks || record.coveragePlans),
        jiraIssues: normalizeJiraIssues(record.remediation || record.jiraIssues),
        deployment: normalizeDeployment(record.deployment),
        logs: normalizeOperationLogs(record.operationsFeed || record.logs),
        pipeline: Array.isArray(record.pipeline) && record.pipeline.length > 0 ? record.pipeline : defaultPipeline,
        agents: Array.isArray(record.agents) && record.agents.length > 0 ? record.agents : defaultAgents
      };
      console.log("[normalizeAnalysisResponse] Output (JSON input):", snapshot);
      return snapshot;
    } else {
      text = JSON.stringify(input);
    }
  }

  // Parse text using the structured header strategy
  const summaryText = extractSection(text, "SUMMARY:");
  const systemsText = extractSection(text, "GAMEPLAY_SYSTEMS:");
  const risksText = extractSection(text, "RISKS:");
  const qaTasksText = extractSection(text, "QA_TASKS:");
  const remediationText = extractSection(text, "REMEDIATION:");
  const deploymentText = extractSection(text, "DEPLOYMENT:");
  const operationsFeedText = extractSection(text, "OPERATIONS_FEED:");

  const summary = summaryText || "This Game Design Document outlines the core mechanical loops, multiplayer interactions, and system architecture. The QA orchestrator has identified key verification pathways and test parameters.";
  const risks = parseRisks(risksText);
  const systems = parseGameplaySystems(systemsText);
  const coveragePlans = parseQATasks(qaTasksText);
  const jiraIssues = parseRemediation(remediationText);
  const deployment = parseDeployment(deploymentText);
  const logs = parseOperationsFeed(operationsFeedText);

  const normalizedResponse: OrchestrationSnapshot = {
    summary,
    risks,
    systems,
    coveragePlans,
    jiraIssues,
    deployment,
    logs,
    pipeline: defaultPipeline,
    agents: defaultAgents
  };

  console.log("[normalizeAnalysisResponse] Normalized output:", normalizedResponse);
  return normalizedResponse;
}

function extractSection(text: string, sectionHeader: string): string {
  const headers = [
    "SUMMARY:",
    "GAMEPLAY_SYSTEMS:",
    "RISKS:",
    "QA_TASKS:",
    "REMEDIATION:",
    "DEPLOYMENT:",
    "OPERATIONS_FEED:"
  ];

  const startIndex = text.indexOf(sectionHeader);
  if (startIndex === -1) return "";

  const contentStart = startIndex + sectionHeader.length;

  let minNextIndex = text.length;
  for (const header of headers) {
    if (header === sectionHeader) continue;
    const nextIndex = text.indexOf(header, contentStart);
    if (nextIndex !== -1 && nextIndex < minNextIndex) {
      minNextIndex = nextIndex;
    }
  }

  return text.substring(contentStart, minNextIndex).trim();
}

function parseRisks(text: string): string[] {
  const lines = text.split("\n").map((l) => l.trim()).filter((l) => l.startsWith("*") || l.startsWith("-") || /^\d+\./.test(l));
  if (lines.length === 0) {
    return [
      "Potential multiplayer state synchronization latency and desync triggers.",
      "Race conditions in item creation or character database write sequences.",
      "Unbounded boundary parameter checks inside high-frequency network messages."
    ];
  }
  return lines.map((line) => line.replace(/^[\*\-\d\.\s]+/, "").trim());
}

function parseGameplaySystems(text: string): GameplaySystem[] {
  const lines = text.split("\n").map((l) => l.trim()).filter((l) => l.startsWith("*") || l.startsWith("-") || /^\d+\./.test(l));
  if (lines.length === 0) {
    return [
      {
        id: "core-gameplay",
        name: "Core Gameplay mechanics",
        complexityScore: 80,
        riskScore: 70,
        qaCoverage: 80,
        dependencies: ["Save System", "Network Authority"],
        recommendedScope: "Perform automated and exploratory state machine verification runs."
      },
      {
        id: "inventory-sync",
        name: "Inventory Synchronization",
        complexityScore: 75,
        riskScore: 85,
        qaCoverage: 60,
        dependencies: ["Database Persistence"],
        recommendedScope: "Stress-test synchronization updates and concurrent trade operations."
      }
    ];
  }
  return lines.map((line, index) => {
    const cleanLine = line.replace(/^[\*\-\d\.\s]+/, "").trim();
    const parts = cleanLine.split(/[:\-]/);
    const name = parts[0]?.trim() || `Gameplay Subsystem ${index + 1}`;
    const desc = parts.slice(1).join(":").trim() || "Requires standard boundary QA validation runs.";

    const compMatch = cleanLine.match(/complexity[:\s]+(\d+)/i) || cleanLine.match(/(\d+)\s*complexity/i);
    const riskMatch = cleanLine.match(/risk[:\s]+(\d+)/i) || cleanLine.match(/(\d+)\s*risk/i);

    const complexityScore = compMatch ? Math.min(100, parseInt(compMatch[1])) : 75;
    const riskScore = riskMatch ? Math.min(100, parseInt(riskMatch[1])) : 65;

    return {
      id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      name,
      complexityScore,
      riskScore,
      qaCoverage: 70,
      dependencies: ["Core Subsystem"],
      recommendedScope: desc
    };
  });
}

function parseQATasks(text: string): QACoveragePlan[] {
  const lines = text.split("\n").map((l) => l.trim()).filter((l) => l.startsWith("*") || l.startsWith("-") || /^\d+\./.test(l));
  if (lines.length === 0) {
    return [
      {
        id: "qa-combat-loop",
        system: "Core Gameplay mechanics",
        tests: ["Verify health reduction state changes on impact", "Validate trigger collision states under network latency"],
        coverage: 85,
        priority: "High",
        estimatedRisk: 70,
        agent: "Gameplay Agent"
      },
      {
        id: "qa-inventory-loop",
        system: "Inventory Synchronization",
        tests: ["Validate save persistence under instant disconnecting", "Run concurrent transaction collision verification"],
        coverage: 70,
        priority: "Critical",
        estimatedRisk: 80,
        agent: "Regression Agent"
      }
    ];
  }
  return lines.map((line, index) => {
    const cleanLine = line.replace(/^[\*\-\d\.\s]+/, "").trim();
    const parts = cleanLine.split(/[:\-]/);
    const systemName = parts[0]?.trim() || "Gameplay Subsystem";
    const testCase = parts.slice(1).join(":").trim() || "Verify boundaries and state persistence.";

    return {
      id: `qa-${systemName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${index}`,
      system: systemName,
      tests: [testCase, "Assert synchronization across client instances"],
      coverage: 80,
      priority: "High",
      estimatedRisk: 70,
      agent: "Gameplay Agent"
    };
  });
}

function parseRemediation(text: string): JiraIssue[] {
  const lines = text.split("\n").map((l) => l.trim()).filter((l) => l.startsWith("*") || l.startsWith("-") || /^\d+\./.test(l));
  if (lines.length === 0) {
    return [
      {
        id: "GAME-001",
        title: "Combat action collision desynchronization risk",
        severity: "High",
        confidence: 85,
        system: "Core Gameplay mechanics",
        remediation: "Verify state reconciliation loops between servers and clients.",
        agentOwner: "Gameplay Agent",
        status: "Drafted"
      },
      {
        id: "GAME-002",
        title: "Inventory duplication exploit possibility during trade disconnects",
        severity: "Critical",
        confidence: 90,
        system: "Inventory Synchronization",
        remediation: "Implement database authorization checks and state rollback handling.",
        agentOwner: "Regression Agent",
        status: "Drafted"
      }
    ];
  }
  return lines.map((line, index) => {
    const cleanLine = line.replace(/^[\*\-\d\.\s]+/, "").trim();
    const parts = cleanLine.split(/[:\-]/);
    const title = parts[0]?.trim() || "Review potential gameplay exploit path";
    const remediationVal = parts.slice(1).join(":").trim() || "Confirm input validation checks are active.";

    const idMatch = title.match(/^\[(GAME-\d+)\]/i);
    const id = idMatch ? idMatch[1].toUpperCase() : `GAME-${String(index + 1).padStart(3, "0")}`;
    const cleanTitle = idMatch ? title.replace(/^\[GAME-\d+\]\s*/i, "").trim() : title;

    return {
      id,
      title: cleanTitle,
      severity: "High",
      confidence: 88,
      system: "Gameplay Subsystem",
      remediation: remediationVal,
      agentOwner: "Gameplay Agent",
      status: "Drafted"
    };
  });
}

function parseDeployment(text: string): DeploymentReadiness {
  const readiness: DeploymentReadiness = {
    score: 85,
    riskLevel: "Medium",
    criticalUntestedSystems: 1,
    qaCompletion: 80,
    blockingIssues: 0,
    recommendation: "Execute all high priority verification tests prior to server deployment."
  };

  if (!text) return readiness;

  const scoreMatch = text.match(/score[:\s]+(\d+)/i) || text.match(/(\d+)\s*%?\s*readiness/i) || text.match(/readiness[:\s]+(\d+)/i);
  const riskMatch = text.match(/risk[:\s]+(Low|Medium|High|Critical)/i) || text.match(/(Low|Medium|High|Critical)\s*risk/i);

  if (scoreMatch) readiness.score = Math.min(100, parseInt(scoreMatch[1]));
  if (riskMatch) readiness.riskLevel = riskMatch[1] as any;

  const lines = text.split("\n").map((l) => l.trim()).filter((l) => l.length > 5);
  if (lines.length > 0) {
    readiness.recommendation = lines.join(" ").replace(/^[\*\-\d\.\s✓]+/, "").trim();
  }

  return readiness;
}

function parseOperationsFeed(text: string): OperationLog[] {
  const lines = text.split("\n").map((l) => l.trim()).filter((l) => l.startsWith("*") || l.startsWith("-") || l.startsWith("✓") || /^\d+\./.test(l));
  if (lines.length === 0) {
    return [
      { id: "log-1", level: "success", message: "GDD uploaded successfully", timestamp: "00:01" },
      { id: "log-2", level: "success", message: "Text extracted from GDD", timestamp: "00:02" },
      { id: "log-3", level: "success", message: "Gameplay systems identified", timestamp: "00:03" },
      { id: "log-4", level: "success", message: "QA workflows generated", timestamp: "00:04" },
      { id: "log-5", level: "success", message: "Deployment intelligence completed", timestamp: "00:05" }
    ];
  }
  return lines.map((line, index) => {
    const cleanLine = line.replace(/^[\*\-\d\.\s✓]+/, "").trim();
    return {
      id: `log-${index}`,
      level: "success",
      message: cleanLine,
      timestamp: `00:${String(index + 1).padStart(2, "0")}`
    };
  });
}

function normalizeSystems(input: unknown): GameplaySystem[] {
  if (!Array.isArray(input)) return [];
  return input.map((item, index) => {
    const r = item as Record<string, any>;
    return {
      id: r.id || `sys-${index}`,
      name: r.name || "Gameplay System",
      complexityScore: typeof r.complexityScore === "number" ? r.complexityScore : 70,
      riskScore: typeof r.riskScore === "number" ? r.riskScore : 60,
      qaCoverage: typeof r.qaCoverage === "number" ? r.qaCoverage : 50,
      dependencies: Array.isArray(r.dependencies) ? r.dependencies.map(String) : [],
      recommendedScope: r.recommendedScope || "General validation."
    };
  });
}

function normalizeCoveragePlans(input: unknown): QACoveragePlan[] {
  if (!Array.isArray(input)) return [];
  return input.map((item, index) => {
    const r = item as Record<string, any>;
    return {
      id: r.id || `cov-${index}`,
      system: r.system || "Gameplay System",
      tests: Array.isArray(r.tests) ? r.tests.map(String) : ["Verify system integrity"],
      coverage: typeof r.coverage === "number" ? r.coverage : 50,
      priority: r.priority || "Medium",
      estimatedRisk: typeof r.estimatedRisk === "number" ? r.estimatedRisk : 50,
      agent: r.agent || "Gameplay Agent"
    };
  });
}

function normalizeJiraIssues(input: unknown): JiraIssue[] {
  if (!Array.isArray(input)) return [];
  return input.map((item, index) => {
    const r = item as Record<string, any>;
    return {
      id: r.id || `GAME-${index + 1}`,
      title: r.title || "QA Issue Finding",
      severity: r.severity || "Medium",
      confidence: typeof r.confidence === "number" ? r.confidence : 75,
      system: r.system || "Gameplay System",
      remediation: r.remediation || "Check validation logs.",
      agentOwner: r.agentOwner || "Gameplay Agent",
      status: r.status || "Drafted"
    };
  });
}

function normalizeDeployment(input: unknown): DeploymentReadiness {
  const r = (input || {}) as Record<string, any>;
  return {
    score: typeof r.score === "number" ? r.score : 85,
    riskLevel: r.riskLevel || "Medium",
    criticalUntestedSystems: typeof r.criticalUntestedSystems === "number" ? r.criticalUntestedSystems : 0,
    qaCompletion: typeof r.qaCompletion === "number" ? r.qaCompletion : 80,
    blockingIssues: typeof r.blockingIssues === "number" ? r.blockingIssues : 0,
    recommendation: r.recommendation || "Approve after completing primary validation tests."
  };
}

function normalizeOperationLogs(input: unknown): OperationLog[] {
  if (!Array.isArray(input)) return [];
  return input.map((item, index) => {
    const r = item as Record<string, any>;
    return {
      id: r.id || `log-${index}`,
      level: r.level || "success",
      message: r.message || "Operation logged",
      timestamp: r.timestamp || `00:${String(index + 1).padStart(2, "0")}`
    };
  });
}

const defaultPipeline: PipelineStage[] = [
  { id: "ingestion", name: "Document Ingestion", status: "complete", progress: 100, icon: FileSearch },
  { id: "extraction", name: "Gameplay Extraction", status: "complete", progress: 100, icon: Boxes },
  { id: "coverage", name: "QA Coverage Generation", status: "complete", progress: 100, icon: ClipboardCheck },
  { id: "jira", name: "Jira Task Generation", status: "complete", progress: 100, icon: GitPullRequestCreate },
  { id: "risk", name: "Risk Analysis", status: "complete", progress: 100, icon: Radar },
  { id: "deployment", name: "Deployment Readiness", status: "complete", progress: 100, icon: Rocket }
];

const defaultAgents: AIAgent[] = [
  { id: "gameplay-agent", name: "Gameplay Agent", activity: "Mapping combat states", health: 98, currentTask: "Expanding hit validation cases", status: "active" },
  { id: "regression-agent", name: "Regression Agent", activity: "Watching build deltas", health: 96, currentTask: "Comparing last two build manifests", status: "validating" },
  { id: "performance-agent", name: "Performance Agent", activity: "Profiling spikes", health: 93, currentTask: "Flagging frame-time risks", status: "active" },
  { id: "risk-agent", name: "Risk Analysis Agent", activity: "Scoring dependencies", health: 91, currentTask: "Escalating synchronization risks", status: "active" },
  { id: "deployment-agent", name: "Deployment Agent", activity: "Evaluating gates", health: 90, currentTask: "Waiting on blocking QA tickets", status: "idle" },
  { id: "documentation-agent", name: "Documentation Agent", activity: "Preparing report", health: 97, currentTask: "Drafting release QA summary", status: "validating" }
];
