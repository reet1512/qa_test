export function normalizeAnalysisResponse(raw: string) {
  let parsed: any = {};
  
  try {
    parsed = JSON.parse(raw);
  } catch (e) {
    console.error("[Normalizer] Failed to parse JSON, falling back to empty response", e);
  }

  // Handle both flat schema and nested { response: { summary: ... } } schemas
  const summaryObj = parsed.response ? parsed.response : parsed;
  const summaryRaw = summaryObj.summary || summaryObj.SUMMARY || parsed.summary || parsed.SUMMARY || "";
  const summary = typeof summaryRaw === "string" && summaryRaw.trim().length > 0 ? summaryRaw.trim() : "";

  // The model may return objects or strings in arrays based on the simple schema provided.
  // We'll normalize them to the expected OrchestrationSnapshot interfaces.
  const systemsObj = parsed.response ? (parsed.response.systems || parsed.response.GAMEPLAY_SYSTEMS) : null;
  const systemsList = systemsObj || parsed.systems || parsed.GAMEPLAY_SYSTEMS || [];
  const systems = systemsList.map((item: any, index: number) => {
    const isString = typeof item === 'string';
    return {
      id: `system-${index}`,
      name: isString ? item.replace(/^\*\s*/, "").split(":")[0]?.trim() || `System ${index}` : item.name || `System ${index}`,
      description: isString ? item : item.description || "System overview",
      complexityScore: item.complexityScore || 75,
      riskScore: item.riskScore || 65,
      qaCoverage: item.qaCoverage || 70,
      dependencies: item.dependencies || [],
      recommendedScope: item.recommendedScope || "Comprehensive validation",
    };
  });

  const risks = (parsed.risks || parsed.RISKS || []).map((r: any) => typeof r === 'string' ? r.replace(/^\*\s*/, "") : r.description || JSON.stringify(r));

  const coveragePlans = (parsed.coveragePlans || parsed.QA_TASKS || []).map((item: any, index: number) => {
    const isString = typeof item === 'string';
    return {
      id: `qa-${index}`,
      system: isString ? item.split(":")[0]?.replace(/^\*\s*/, "").trim() || `Task ${index}` : item.system || `Task ${index}`,
      tests: isString ? [item] : item.tests || ["Run validation workflows"],
      coverage: item.coverage || 70,
      priority: item.priority || "High",
      estimatedRisk: item.estimatedRisk || 65,
      agent: "QA Orchestrator",
    };
  });

  const jiraIssues = (parsed.jiraIssues || parsed.REMEDIATION || []).map((item: any, index: number) => {
    const isString = typeof item === 'string';
    return {
      id: `jira-${index}`,
      title: isString ? item : item.title || "Remediation Task",
      severity: item.severity || "High",
      confidence: item.confidence || 80,
      system: item.system || "Gameplay",
      remediation: isString ? item : item.remediation || "Execute required changes",
      agentOwner: "QA Orchestrator",
      status: "Drafted",
    };
  });

  const logs = (parsed.operationsFeed || parsed.OPERATIONS_FEED || []).map((line: any) => ({
    level: "info",
    message: typeof line === 'string' ? line : JSON.stringify(line),
  }));

  const deployData = parsed.deployment || parsed.DEPLOYMENT || {};

  const deployment = {
    score: typeof deployData.score === "number" ? deployData.score : typeof deployData.Score === "number" ? deployData.Score : 70,
    riskLevel: deployData.riskLevel || deployData["Risk Level"] || "Medium",
    criticalUntestedSystems: risks.length,
    qaCompletion: 75,
    blockingIssues: jiraIssues.length,
    recommendation: deployData.recommendation || deployData.Recommendation || "Complete QA validation before deployment",
  };

  return {
    summary,
    systems,
    risks,
    coveragePlans,
    jiraIssues,
    logs,
    deployment,
    pipeline: [],
    agents: [],
  };
}
