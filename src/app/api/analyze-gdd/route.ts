import { NextRequest, NextResponse } from "next/server";

import type { GroqAnalysisPayload } from "@/types/groq-analysis";
import { normalizeAnalysisResponse } from "@/lib/normalizeAnalysisResponse";

const OLLAMA_API_URL = "http://localhost:11434/api/generate";

async function getAvailableOllamaModel(): Promise<string> {
  try {
    const res = await fetch("http://localhost:11434/api/tags", { signal: AbortSignal.timeout(5000) });
    if (res.ok) {
      const data = await res.json() as { models?: Array<{ name: string }> };
      const models = data.models?.map(m => m.name) || [];
      const modelNames = models.map(m => m.split(":")[0]);
      console.log("[Ollama] Local models found:", models);
      if (models.includes("llama3.2:3b") || modelNames.includes("llama3.2")) {
        return "llama3.2:3b";
      }
      if (models.includes("phi3:mini") || modelNames.includes("phi3")) {
        return "phi3:mini";
      }
      if (models.includes("qwen2.5:7b") || modelNames.includes("qwen2.5")) {
        return "qwen2.5:7b";
      }
      if (models.includes("llama3.1:8b") || modelNames.includes("llama3.1")) {
        return "llama3.1:8b";
      }
      if (models.length > 0) {
        return models[0];
      }
    }
  } catch (e) {
    console.warn("[Ollama] Failed to fetch tags, defaulting to llama3.2:3b");
  }
  return "llama3.2:3b";
}

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "A GDD file is required." }, { status: 400 });
    }

    console.log(`[AnalyzeGdd] Processing upload for file: ${file.name}`);

    const extension = file.name.split(".").pop()?.toLowerCase();

    // For PDF, DOCX, DOC files, forward to Flask backend for extraction
    if (extension && ["pdf", "docx", "doc"].includes(extension)) {
      console.log(`[AnalyzeGdd] Forwarding ${extension.toUpperCase()} to Flask backend for extraction`);
      const flaskResponse = await forwardToFlaskBackend(file);
      return NextResponse.json(flaskResponse);
    }

    // For text files, extract locally and call Ollama directly
    console.log(`[AnalyzeGdd] Processing ${extension || "unknown"} file locally`);
    const gddContent = await extractText(file);

    if (gddContent.trim().length < 20) {
      return NextResponse.json({ error: "The uploaded file does not contain enough readable text for analysis." }, { status: 400 });
    }

    const activeModel = await getAvailableOllamaModel();
    const analysis = await callOllama(gddContent, file.name, activeModel);

    return NextResponse.json({
      success: true,
      fileName: file.name,
      provider: "ollama",
      model: activeModel,
      analysis
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected Ollama analysis error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

async function forwardToFlaskBackend(file: File) {
  try {
    console.log(`[FlaskForward] Sending ${file.name} to Flask backend...`);
    const buffer = await file.arrayBuffer();
    const flaskFormData = new FormData();
    flaskFormData.append("file", new Blob([buffer], { type: file.type }), file.name);

    const flaskResponse = await fetch("http://localhost:5000/api/analyze-gdd", {
      method: "POST",
      body: flaskFormData
    });

    if (!flaskResponse.ok) {
      const errorData = await flaskResponse.json().catch(() => ({ error: "Unknown error" }));
      const errorMsg = errorData?.error || `HTTP ${flaskResponse.status}`;
      throw new Error(`Flask backend error: ${errorMsg}`);
    }

    const result = (await flaskResponse.json()) as {
      success?: boolean;
      file_name?: string;
      file_type?: string;
      analysis?: Record<string, unknown>;
      error?: string;
    };

    if (!result.success || !result.analysis) {
      throw new Error("Flask backend returned invalid response format");
    }

    const activeModel = await getAvailableOllamaModel();
    console.log(`[FlaskForward] Successfully received analysis from Flask`);
    return {
      success: true,
      fileName: result.file_name || file.name,
      fileType: result.file_type,
      provider: "ollama",
      model: activeModel,
      analysis: result.analysis
    };
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Unknown error";
    console.error(`[FlaskForward] Failed: ${msg}`);
    throw new Error(`Document extraction failed: Ensure Flask backend is running on port 5000. Error: ${msg}`);
  }
}

async function extractText(file: File) {
  const extension = file.name.split(".").pop()?.toLowerCase();

  // For text files, extract directly
  if (extension && ["txt", "md", "markdown", "json"].includes(extension)) {
    console.log(`[ExtractText] Reading text file: ${file.name}`);
    return file.text();
  }

  // For other files, try text extraction with quality check
  console.log(`[ExtractText] Attempting text extraction for: ${file.name}`);
  const raw = await file.text();
  const printableRatio = raw.replace(/[^\x20-\x7E\r\n\t]/g, "").length / Math.max(raw.length, 1);

  if (printableRatio > 0.7) {
    console.log(`[ExtractText] File has acceptable text quality (${(printableRatio * 100).toFixed(1)}%)`);
    return raw;
  }

  throw new Error("Unsupported file format or binary content. Please upload TXT, MD, PDF, or DOCX files. Ensure Flask backend is running on port 5000 for PDF/DOCX extraction.");
}

async function callOllama(gddContent: string, fileName: string, activeModel: string): Promise<any> {
  try {
    console.log("[Ollama] Active model selected:", activeModel);
    console.log(`[Ollama] Starting analysis with model: ${activeModel}`);
    console.log(`[Ollama] Content length: ${gddContent.length} chars, File: ${fileName}`);

    const response = await fetch(OLLAMA_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "qwen2.5:7b",
        prompt: `
Return ONLY valid JSON.

Schema:
{
  "summary": "string",
  "systems": [],
  "risks": [],
  "coveragePlans": [],
  "jiraIssues": [],
  "deployment": {
    "score": number,
    "riskLevel": "string",
    "recommendation": "string"
  }
}

GDD:
${gddContent.slice(0, 15000)}
`,
        stream: false,
        format: "json",
      })
    });

    if (!response.ok) {
      console.error(`[Ollama] API error: ${response.statusText}`);
      return createFallbackAnalysis();
    }

    const result = (await response.json()) as {
      response?: string;
    };

    if (!result.response) {
      console.warn("[Ollama] No response key in payload");
      return createFallbackAnalysis();
    }

    const content = result.response.trim();

    if (!content || content.length === 0) {
      console.warn("[Ollama] Empty content returned");
      return createFallbackAnalysis();
    }

    const normalized = normalizeAnalysisResponse(content);
    console.log("Normalized Analysis:", normalized);
    return normalized;
  } catch (error) {
    console.error("[Ollama] Analysis error:", error instanceof Error ? error.message : String(error));
    return createFallbackAnalysis();
  }
}

function createFallbackAnalysis(): GroqAnalysisPayload {
  console.log("[Ollama] Using fallback analysis response");
  return {
    pipeline: [
      { id: "ingestion", name: "Document Ingestion", status: "complete", progress: 100 },
      { id: "extraction", name: "Gameplay Extraction", status: "complete", progress: 100 },
      { id: "coverage", name: "QA Coverage Generation", status: "warning", progress: 85 },
      { id: "jira", name: "Jira Task Generation", status: "warning", progress: 75 },
      { id: "risk", name: "Risk Analysis", status: "warning", progress: 80 },
      { id: "deployment", name: "Deployment Readiness", status: "warning", progress: 70 }
    ],
    logs: [
      { level: "info", message: "GDD ingestion started..." },
      { level: "success", message: "Document extraction complete" },
      { level: "warning", message: "Ollama API unavailable - using fallback analysis patterns" },
      { level: "info", message: "Generating QA coverage from GDD structure" },
      { level: "info", message: "Creating Jira-ready tickets" }
    ],
    systems: [
      {
        id: "core-gameplay",
        name: "Core Gameplay",
        complexityScore: 65,
        riskScore: 70,
        qaCoverage: 75,
        dependencies: ["Save System", "Physics Engine"],
        recommendedScope: "Comprehensive playthrough testing and edge case validation"
      }
    ],
    coveragePlans: [
      {
        id: "core-gameplay-coverage",
        system: "Core Gameplay",
        tests: ["Main quest flow", "Combat mechanics", "Inventory management"],
        coverage: 75,
        priority: "Critical",
        estimatedRisk: 70,
        agent: "QA Orchestrator"
      }
    ],
    jiraIssues: [
      {
        id: "GAME-001",
        title: "Execute comprehensive QA workflow",
        severity: "High",
        confidence: 65,
        system: "Core Gameplay",
        remediation: "Run full test suite and validate edge cases",
        agentOwner: "QA Orchestrator",
        status: "Drafted"
      }
    ],
    agents: [
      { id: "qa-orchestrator", name: "QA Orchestrator", activity: "Analyzing GDD", health: 85, currentTask: "Fallback analysis", status: "active" }
    ],
    deployment: {
      score: 70,
      riskLevel: "Medium",
      criticalUntestedSystems: 1,
      qaCompletion: 75,
      blockingIssues: 0,
      recommendation: "Complete full QA validation before deployment"
    }
  };
}

function buildPrompt(gddContent: string, fileName: string) {
  return `
You are a senior AAA game studio QA orchestration architect.

You specialize in:
* multiplayer systems testing
* gameplay validation
* progression systems
* inventory persistence
* server authority
* live-service deployment
* regression risk analysis
* certification readiness
* edge-case discovery

Analyze the uploaded Game Design Document like a real game studio QA lead.
Generate highly specific, realistic operational QA intelligence. Avoid generic recommendations.

Focus on:
* edge cases
* gameplay failure scenarios
* synchronization issues
* persistence corruption risks
* state-transition failures
* progression blockers
* deployment instability
* validation workflows

SPECIFICITY REQUIREMENTS:
- BAD: "Verify controls" -> GOOD: "Validate dodge-cancel input buffering during latency spikes exceeding 120ms"
- BAD: "Test multiplayer" -> GOOD: "Validate host migration recovery during active combat sessions"
- BAD: "Check save system" -> GOOD: "Verify inventory persistence integrity after interrupted autosave rollback"

File Name: ${fileName}

Analyze the GDD content provided below and return your analysis.

Return ONLY valid JSON.
No markdown.
No explanations.
No code blocks.

Make sure the JSON matches this exact structure:
{
  "SUMMARY": "A deep, realistic multi-line executive summary...",
  "GAMEPLAY_SYSTEMS": [
    "* System Name: Description of complexity..."
  ],
  "RISKS": [
    "* Specific QA risk..."
  ],
  "QA_TASKS": [
    "* Target System Name: Specific test case..."
  ],
  "REMEDIATION": [
    "* [GAME-123] Validate issue: Remediation step..."
  ],
  "DEPLOYMENT": {
    "Score": 78,
    "Risk Level": "High",
    "Recommendation": "Specific recommendation..."
  },
  "OPERATIONS_FEED": [
    "Ingestion: GDD uploaded successfully"
  ]
}

GDD Content:
${gddContent}
`;
}
