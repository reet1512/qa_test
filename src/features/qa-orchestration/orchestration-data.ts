import {
  Bot,
  Boxes,
  ClipboardCheck,
  FileSearch,
  GitPullRequestCreate,
  Radar,
  Rocket
} from "lucide-react";

import type { OrchestrationSnapshot } from "@/types/orchestration";

export const orchestrationSnapshot: OrchestrationSnapshot = {
  pipeline: [
    { id: "ingestion", name: "Document Ingestion", status: "complete", progress: 100, icon: FileSearch },
    { id: "extraction", name: "Gameplay Extraction", status: "complete", progress: 100, icon: Boxes },
    { id: "coverage", name: "QA Coverage Generation", status: "processing", progress: 78, icon: ClipboardCheck },
    { id: "jira", name: "Jira Task Generation", status: "processing", progress: 64, icon: GitPullRequestCreate },
    { id: "risk", name: "Risk Analysis", status: "warning", progress: 89, icon: Radar },
    { id: "deployment", name: "Deployment Readiness", status: "queued", progress: 42, icon: Rocket }
  ],
  logs: [
    { id: "l1", level: "success", message: "GDD parsed successfully", timestamp: "14:32:01" },
    { id: "l2", level: "success", message: "Gameplay systems extracted", timestamp: "14:32:04" },
    { id: "l3", level: "info", message: "Multiplayer combat detected", timestamp: "14:32:08" },
    { id: "l4", level: "info", message: "Inventory subsystem identified", timestamp: "14:32:11" },
    { id: "l5", level: "warning", message: "High-risk synchronization dependency found", timestamp: "14:32:14" },
    { id: "l6", level: "success", message: "Generated 24 QA coverage tasks", timestamp: "14:32:19" },
    { id: "l7", level: "success", message: "Jira ticket GAME-221 created", timestamp: "14:32:22" },
    { id: "l8", level: "info", message: "Regression Agent assigned latency validation", timestamp: "14:32:25" },
    { id: "l9", level: "success", message: "Deployment readiness score calculated", timestamp: "14:32:31" }
  ],
  systems: [
    {
      id: "combat",
      name: "Combat System",
      complexityScore: 82,
      riskScore: 74,
      qaCoverage: 91,
      dependencies: ["Animation", "Network Sync", "Damage Model"],
      recommendedScope: "Hit registration, combat state transitions, balancing and latency stress coverage."
    },
    {
      id: "inventory",
      name: "Inventory System",
      complexityScore: 68,
      riskScore: 57,
      qaCoverage: 84,
      dependencies: ["Save Data", "Economy", "Crafting"],
      recommendedScope: "Persistence, stack limits, duplication paths and rollback-safe item mutations."
    },
    {
      id: "crafting",
      name: "Crafting System",
      complexityScore: 61,
      riskScore: 48,
      qaCoverage: 79,
      dependencies: ["Inventory", "Resources"],
      recommendedScope: "Recipe validation, failure states, resource refunds and progression unlock coverage."
    },
    {
      id: "multiplayer",
      name: "Multiplayer Sync",
      complexityScore: 93,
      riskScore: 88,
      qaCoverage: 72,
      dependencies: ["Combat", "Matchmaking", "Replication"],
      recommendedScope: "Desync detection, packet loss recovery, host migration and exploit timing checks."
    },
    {
      id: "boss-ai",
      name: "Boss AI",
      complexityScore: 76,
      riskScore: 69,
      qaCoverage: 81,
      dependencies: ["Combat", "Navigation", "Phases"],
      recommendedScope: "Phase transitions, pursuit states, fail-safe recovery and difficulty tuning passes."
    },
    {
      id: "ui",
      name: "UI Navigation",
      complexityScore: 44,
      riskScore: 35,
      qaCoverage: 94,
      dependencies: ["Input", "Localization", "Accessibility"],
      recommendedScope: "Controller flow, focus traps, localization overflow and menu recovery scenarios."
    }
  ],
  coveragePlans: [
    {
      id: "qa-combat",
      system: "Combat System",
      tests: ["Hit registration validation", "Damage balancing tests", "Latency synchronization checks"],
      coverage: 91,
      priority: "High",
      estimatedRisk: 74,
      agent: "Gameplay Agent"
    },
    {
      id: "qa-inventory",
      system: "Inventory System",
      tests: ["Persistence validation", "Duplication exploit testing", "Save/load edge cases"],
      coverage: 84,
      priority: "Medium",
      estimatedRisk: 57,
      agent: "Regression Agent"
    },
    {
      id: "qa-multiplayer",
      system: "Multiplayer Sync",
      tests: ["Packet loss soak", "Host migration recovery", "Combat rollback mismatch detection"],
      coverage: 72,
      priority: "Critical",
      estimatedRisk: 88,
      agent: "Risk Analysis Agent"
    }
  ],
  jiraIssues: [
    {
      id: "GAME-221",
      title: "Validate multiplayer synchronization edge cases",
      severity: "High",
      confidence: 92,
      system: "Multiplayer Combat",
      remediation: "Add latency matrix pass covering rollback, respawn, and damage reconciliation.",
      agentOwner: "Regression QA Agent",
      status: "Ready"
    },
    {
      id: "GAME-224",
      title: "Add inventory save/load exploit regression suite",
      severity: "Medium",
      confidence: 87,
      system: "Inventory System",
      remediation: "Generate persistence tests for item stack mutation during disconnect and reload.",
      agentOwner: "Gameplay Agent",
      status: "Drafted"
    },
    {
      id: "GAME-229",
      title: "Block deployment until boss AI recovery paths are verified",
      severity: "High",
      confidence: 89,
      system: "Boss AI",
      remediation: "Run encounter state-machine coverage for stun, phase shift, nav fail, and player wipe.",
      agentOwner: "Risk Analysis Agent",
      status: "In validation"
    }
  ],
  agents: [
    {
      id: "gameplay-agent",
      name: "Gameplay Agent",
      activity: "Mapping combat states",
      health: 98,
      currentTask: "Expanding hit validation cases",
      status: "active"
    },
    {
      id: "regression-agent",
      name: "Regression Agent",
      activity: "Watching build deltas",
      health: 96,
      currentTask: "Comparing last two build manifests",
      status: "validating"
    },
    {
      id: "performance-agent",
      name: "Performance Agent",
      activity: "Profiling spikes",
      health: 93,
      currentTask: "Flagging frame-time risks near boss arena",
      status: "active"
    },
    {
      id: "risk-agent",
      name: "Risk Analysis Agent",
      activity: "Scoring dependencies",
      health: 91,
      currentTask: "Escalating network synchronization risk",
      status: "active"
    },
    {
      id: "deployment-agent",
      name: "Deployment Agent",
      activity: "Evaluating gates",
      health: 90,
      currentTask: "Waiting on blocking QA tickets",
      status: "idle"
    },
    {
      id: "documentation-agent",
      name: "Documentation Agent",
      activity: "Preparing report",
      health: 97,
      currentTask: "Drafting release QA summary",
      status: "validating"
    }
  ],
  deployment: {
    score: 89,
    riskLevel: "Medium",
    criticalUntestedSystems: 1,
    qaCompletion: 86,
    blockingIssues: 2,
    recommendation: "Additional multiplayer validation recommended before deployment."
  }
};

export const activeAutonomySignal = {
  icon: Bot,
  label: "6 AI agents orchestrating QA workflow",
  confidence: 94
};
