"use client";

import { Download, Rocket, ShieldAlert } from "lucide-react";
import { motion } from "framer-motion";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { DeploymentReadiness, OrchestrationSnapshot } from "@/types/orchestration";
import { riskTone } from "@/utils/format";

interface DeploymentReadinessPanelProps {
  readiness?: DeploymentReadiness | null;
  snapshot?: OrchestrationSnapshot | null;
  fileName?: string | null;
}

export function DeploymentReadinessPanel({ readiness, snapshot, fileName }: DeploymentReadinessPanelProps) {
  const safeReadiness: DeploymentReadiness = {
    score: typeof readiness?.score === "number" ? readiness.score : 0,
    riskLevel: readiness?.riskLevel ?? "Medium",
    criticalUntestedSystems: typeof readiness?.criticalUntestedSystems === "number" ? readiness.criticalUntestedSystems : 0,
    qaCompletion: typeof readiness?.qaCompletion === "number" ? readiness.qaCompletion : 0,
    blockingIssues: typeof readiness?.blockingIssues === "number" ? readiness.blockingIssues : 0,
    recommendation: readiness?.recommendation ?? "Upload a GDD to begin deployment readiness analysis."
  };

  async function exportReport() {
    if (!snapshot) {
      console.warn("[PDFExport] No snapshot data available to export");
      return;
    }

    const projectName = fileName ? fileName.replace(/\.[^/.]+$/, "") : "project-atlas";
    const timestamp = new Date().toLocaleString();

    let html = `
      <div id="qa-report" style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1e293b; line-height: 1.5; padding: 40px; max-width: 800px; margin: 0 auto; background: white;">
        <h1 style="color: #0f172a; font-size: 28px; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px; margin-bottom: 20px;">Game Studio QA Orchestration Report</h1>
        
        <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 15px; margin-bottom: 25px;">
          <p style="margin: 5px 0; font-size: 14px;"><strong>Project Name:</strong> ${projectName}</p>
          <p style="margin: 5px 0; font-size: 14px;"><strong>Report Timestamp:</strong> ${timestamp}</p>
          <p style="margin: 5px 0; font-size: 14px;"><strong>Deployment Readiness Score:</strong> ${safeReadiness.score}%</p>
          <p style="margin: 5px 0; font-size: 14px;"><strong>Deployment Risk Level:</strong> ${safeReadiness.riskLevel}</p>
        </div>

        <h2 style="color: #1e3a8a; font-size: 20px; margin-top: 30px; border-bottom: 1px solid #e2e8f0; padding-bottom: 5px;">1. Executive Summary & Recommendation</h2>
        ${snapshot.summary ? `<p style="margin-bottom: 15px; font-size: 15px; line-height: 1.6; color: #334155;">${snapshot.summary}</p>` : ''}
        <div style="background-color: #eff6ff; border-left: 4px solid #3b82f6; padding: 15px; border-radius: 4px; font-style: italic; margin-bottom: 25px;">
          <strong>Official Recommendation:</strong><br/>
          ${safeReadiness.recommendation}
        </div>

        <div style="display: flex; gap: 10px; margin-bottom: 25px;">
          <div style="flex: 1; border: 1px solid #e2e8f0; border-radius: 6px; padding: 10px; text-align: center; background-color: #f8fafc;">
            <div style="font-size: 20px; font-weight: bold; color: #1e3a8a;">${safeReadiness.qaCompletion}%</div>
            <div style="font-size: 12px; color: #64748b;">QA Completion</div>
          </div>
          <div style="flex: 1; border: 1px solid #e2e8f0; border-radius: 6px; padding: 10px; text-align: center; background-color: #f8fafc;">
            <div style="font-size: 20px; font-weight: bold; color: #1e3a8a;">${safeReadiness.criticalUntestedSystems}</div>
            <div style="font-size: 12px; color: #64748b;">Critical Untested</div>
          </div>
          <div style="flex: 1; border: 1px solid #e2e8f0; border-radius: 6px; padding: 10px; text-align: center; background-color: #f8fafc;">
            <div style="font-size: 20px; font-weight: bold; color: #1e3a8a;">${safeReadiness.blockingIssues}</div>
            <div style="font-size: 12px; color: #64748b;">Blocking Issues</div>
          </div>
          <div style="flex: 1; border: 1px solid #e2e8f0; border-radius: 6px; padding: 10px; text-align: center; background-color: #f8fafc;">
            <div style="font-size: 20px; font-weight: bold; color: #1e3a8a;">${safeReadiness.score}%</div>
            <div style="font-size: 12px; color: #64748b;">Readiness Score</div>
          </div>
        </div>

        <h2 style="color: #1e3a8a; font-size: 20px; margin-top: 30px; border-bottom: 1px solid #e2e8f0; padding-bottom: 5px;">2. Gameplay System Extraction & Risk Analysis</h2>
    `;

    if (Array.isArray(snapshot.systems) && snapshot.systems.length > 0) {
      snapshot.systems.forEach((sys) => {
        html += `
          <h3 style="color: #0f172a; font-size: 16px; margin-top: 20px;">System: ${sys.name}</h3>
          <ul style="padding-left: 20px; margin-bottom: 8px;">
            <li style="margin-bottom: 8px;"><strong>Complexity Score:</strong> ${sys.complexityScore}/100</li>
            <li style="margin-bottom: 8px;"><strong>Risk Score:</strong> ${sys.riskScore}/100</li>
            <li style="margin-bottom: 8px;"><strong>QA Coverage:</strong> ${sys.qaCoverage}%</li>
            <li style="margin-bottom: 8px;"><strong>System Dependencies:</strong> ${Array.isArray(sys.dependencies) ? sys.dependencies.join(", ") : "None"}</li>
            <li style="margin-bottom: 8px;"><strong>Recommended Scope:</strong> ${sys.recommendedScope}</li>
          </ul>
        `;
      });
    } else {
      html += `<p><em>No gameplay systems extracted.</em></p>`;
    }

    html += `<h2 style="color: #1e3a8a; font-size: 20px; margin-top: 30px; border-bottom: 1px solid #e2e8f0; padding-bottom: 5px;">3. QA Coverage & Validation Planning</h2>`;
    if (Array.isArray(snapshot.coveragePlans) && snapshot.coveragePlans.length > 0) {
      snapshot.coveragePlans.forEach((plan) => {
        html += `
          <h3 style="color: #0f172a; font-size: 16px; margin-top: 20px;">Target System: ${plan.system}</h3>
          <ul style="padding-left: 20px; margin-bottom: 8px;">
            <li style="margin-bottom: 8px;"><strong>Priority:</strong> ${plan.priority}</li>
            <li style="margin-bottom: 8px;"><strong>Estimated Risk:</strong> ${plan.estimatedRisk}/100</li>
            <li style="margin-bottom: 8px;"><strong>Coverage Level:</strong> ${plan.coverage}%</li>
            <li style="margin-bottom: 8px;"><strong>Assigned AI Agent:</strong> ${plan.agent}</li>
            <li style="margin-bottom: 8px;"><strong>Required Verification Tasks:</strong>
              <ul style="padding-left: 20px;">
                ${Array.isArray(plan.tests) ? plan.tests.map(t => `<li style="margin-bottom: 8px;">[ ] ${t}</li>`).join("") : `<li style="margin-bottom: 8px;">[ ] Run basic validation workflows</li>`}
              </ul>
            </li>
          </ul>
        `;
      });
    } else {
      html += `<p><em>No coverage plans generated.</em></p>`;
    }

    html += `<h2 style="color: #1e3a8a; font-size: 20px; margin-top: 30px; border-bottom: 1px solid #e2e8f0; padding-bottom: 5px;">4. Jira-Ready Operational Tasks (Tickets)</h2>`;
    if (Array.isArray(snapshot.jiraIssues) && snapshot.jiraIssues.length > 0) {
      snapshot.jiraIssues.forEach((issue) => {
        html += `
          <div style="border: 1px solid #e2e8f0; border-radius: 6px; padding: 12px; margin-bottom: 12px; background-color: #f8fafc;">
            <div style="display: flex; justify-content: space-between; font-weight: bold; margin-bottom: 5px; font-size: 14px;">
              <span>[${issue.id}] ${issue.title}</span>
              <span>${issue.severity} Severity</span>
            </div>
            <div style="font-size: 13px; color: #475569;">
              <p><strong>System Context:</strong> ${issue.system} | <strong>Assignee:</strong> ${issue.agentOwner} | <strong>Status:</strong> ${issue.status}</p>
              <p><strong>Remediation Action Required:</strong> ${issue.remediation}</p>
            </div>
          </div>
        `;
      });
    } else {
      html += `<p><em>No Jira issues generated.</em></p>`;
    }

    html += `
        <h2 style="color: #1e3a8a; font-size: 20px; margin-top: 30px; border-bottom: 1px solid #e2e8f0; padding-bottom: 5px;">5. Release Approval Checklist</h2>
        <ul style="padding-left: 20px; margin-bottom: 8px;">
          ${safeReadiness.blockingIssues > 0 ? `<li style="margin-bottom: 8px;">[ ] Resolve all ${safeReadiness.blockingIssues} blocking issues identified in Jira.</li>` : ""}
          ${safeReadiness.criticalUntestedSystems > 0 ? `<li style="margin-bottom: 8px;">[ ] Implement test cases for the ${safeReadiness.criticalUntestedSystems} critical untested systems.</li>` : ""}
          <li style="margin-bottom: 8px;">[ ] Ensure final build QA validation reaches target coverage.</li>
        </ul>
        
        <p style="margin-top: 40px; font-size: 11px; color: #64748b; text-align: center;">
          Report generated by Agentic QA Orchestrator (Local Llama/Qwen Intelligence).
        </p>
      </div>
    `;

    try {
      const container = document.createElement("div");
      container.style.position = "absolute";
      container.style.left = "-9999px";
      container.style.top = "0";
      container.innerHTML = html;
      document.body.appendChild(container);

      const element = document.getElementById("qa-report");
      if (!element) {
        console.error("QA report element not found");
        return;
      }

      const html2pdf = (await import('html2pdf.js')).default;

      const opt = {
        margin: 10,
        filename: `qa-report-${projectName.toLowerCase()}.pdf`,
        image: {
          type: "jpeg",
          quality: 0.98,
        },
        html2canvas: {
          scale: 2,
          useCORS: true,
        },
        jsPDF: {
          unit: "mm",
          format: "a4",
          orientation: "portrait",
        },
      };

      await html2pdf().set(opt).from(element).save();

      document.body.removeChild(container);
    } catch (e) {
      console.error("Failed to generate PDF:", e);
      alert("Failed to generate PDF. Check console for details.");
    }
  }

  function handleExportReport() {
    if (!snapshot) {
      console.warn("[ReportExport] No snapshot data available to export");
      return;
    }

    const projectName = fileName ? fileName.replace(/\.[^/.]+$/, "") : "project-atlas";
    const cleanProjectName = projectName.replace(/[^a-zA-Z0-9-_]/g, "_");
    const timestamp = new Date().toLocaleString();

    let md = `# Game Studio QA Orchestration Report\n\n`;
    md += `## Metadata\n`;
    md += `- **Project Name:** ${projectName}\n`;
    md += `- **Report Timestamp:** ${timestamp}\n`;
    md += `- **Orchestration Tool:** Agentic QA Orchestrator (On-Device AI)\n`;
    md += `- **Deployment Readiness Score:** ${safeReadiness.score}%\n`;
    md += `- **Deployment Risk Level:** ${safeReadiness.riskLevel}\n\n`;
    md += `\n`;
    md += `---\n\n`;

    md += `## 1. Executive Summary & Recommendation\n\n`;
    if (snapshot.summary) {
      md += `${snapshot.summary}\n\n`;
    }
    md += `> **Official Recommendation:**\n`;
    md += `> ${safeReadiness.recommendation}\n\n`;
    md += `### Deployment Gate Telemetry\n`;
    md += `- **QA Completion Rate:** ${safeReadiness.qaCompletion}%\n`;
    md += `- **Critical Untested Systems:** ${safeReadiness.criticalUntestedSystems}\n`;
    md += `- **Blocking Issues Identified:** ${safeReadiness.blockingIssues}\n\n`;
    md += `\n`;
    md += `---\n\n`;

    md += `## 2. Gameplay System Extraction & Risk Analysis\n\n`;
    if (Array.isArray(snapshot.systems) && snapshot.systems.length > 0) {
      snapshot.systems.forEach((sys) => {
        md += `### System: ${sys.name}\n`;
        md += `- **Complexity Score:** ${sys.complexityScore}/100\n`;
        md += `- **Risk Score:** ${sys.riskScore}/100\n`;
        md += `- **QA Coverage:** ${sys.qaCoverage}%\n`;
        md += `- **System Dependencies:** ${Array.isArray(sys.dependencies) ? sys.dependencies.join(", ") : "None"}\n`;
        md += `- **Recommended Scope:** ${sys.recommendedScope}\n\n`;
      });
    } else {
      md += `*No gameplay systems extracted.*\n\n`;
    }
    md += `\n`;
    md += `---\n\n`;

    md += `## 3. QA Coverage & Validation Planning\n\n`;
    if (Array.isArray(snapshot.coveragePlans) && snapshot.coveragePlans.length > 0) {
      snapshot.coveragePlans.forEach((plan) => {
        md += `### Target System: ${plan.system}\n`;
        md += `- **Priority:** ${plan.priority}\n`;
        md += `- **Estimated Risk:** ${plan.estimatedRisk}/100\n`;
        md += `- **Coverage Level:** ${plan.coverage}%\n`;
        md += `- **Assigned AI Agent:** ${plan.agent}\n`;
        md += `- **Required Verification Tasks:**\n`;
        if (Array.isArray(plan.tests)) {
          plan.tests.forEach((test) => {
            md += `  - [ ] ${test}\n`;
          });
        } else {
          md += `  - [ ] Run basic validation workflows\n`;
        }
        md += `\n`;
      });
    } else {
      md += `*No coverage plans generated.*\n\n`;
    }
    md += `\n`;
    md += `---\n\n`;

    md += `## 4. Jira-Ready Operational Tasks (Tickets)\n\n`;
    if (Array.isArray(snapshot.jiraIssues) && snapshot.jiraIssues.length > 0) {
      snapshot.jiraIssues.forEach((issue) => {
        md += `### [${issue.id}] ${issue.title}\n`;
        md += `- **System Context:** ${issue.system}\n`;
        md += `- **Severity:** ${issue.severity}\n`;
        md += `- **Confidence Level:** ${issue.confidence}%\n`;
        md += `- **Assignee Agent:** ${issue.agentOwner}\n`;
        md += `- **Status:** ${issue.status}\n`;
        md += `- **Remediation Action Required:** ${issue.remediation}\n\n`;
      });
    } else {
      md += `*No Jira issues generated.*\n\n`;
    }
    md += `\n`;
    md += `---\n\n`;

    md += `## 5. Deployment Risks & Remediation Plan Overview\n\n`;
    md += `### Action Checklist for Release Approval\n`;
    if (safeReadiness.blockingIssues > 0) {
      md += `- [ ] Resolve all ${safeReadiness.blockingIssues} blocking issues identified in Jira issues.\n`;
    }
    if (safeReadiness.criticalUntestedSystems > 0) {
      md += `- [ ] Implement test cases for the ${safeReadiness.criticalUntestedSystems} critical untested systems.\n`;
    }
    md += `- [ ] Ensure final build QA validation reaches 100% target coverage.\n\n`;
    md += `_Report generated by Local AI-assisted QA operations console._\n`;

    const blob = new Blob([md], { type: "text/markdown;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `qa-report-${cleanProjectName.toLowerCase()}.md`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  return (
    <Card className="overflow-hidden border-blue-400/20">
      <CardContent className="relative p-6">
        <div className="absolute right-0 top-0 h-48 w-48 rounded-full bg-blue-500/16 blur-3xl" />
        <div className="relative grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="mb-2 flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-blue-300">
              <ShieldAlert className="h-4 w-4" />
              Deployment Gate
            </p>
            <div className="flex items-end gap-3">
              <motion.span
                className="text-6xl font-semibold text-white"
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
              >
                {safeReadiness.score}%
              </motion.span>
              <span className={`mb-2 rounded-full border px-3 py-1 text-sm ${riskTone(safeReadiness.riskLevel)}`}>{safeReadiness.riskLevel} Risk</span>
            </div>
            <Progress value={safeReadiness.score} className="mt-5 h-2.5" indicatorClassName="from-emerald-400 via-blue-400 to-violet-400" />
          </div>

          <div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Stat label="Critical untested" value={safeReadiness.criticalUntestedSystems} />
              <Stat label="QA completion" value={`${safeReadiness.qaCompletion}%`} />
              <Stat label="Blocking issues" value={safeReadiness.blockingIssues} />
              <Stat label="Readiness" value={`${safeReadiness.score}%`} />
            </div>
            <div className="mt-5 rounded-xl border border-slate-700 bg-slate-950/35 p-4">
              <Badge tone="blue">Recommendation</Badge>
              <p className="mt-3 text-sm leading-6 text-slate-200">{safeReadiness.recommendation}</p>
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <Button variant="secondary" onClick={handleExportReport} disabled={!snapshot}>
                <Download className="h-4 w-4" />
                Export Markdown
              </Button>
              <Button variant="secondary" onClick={exportReport} disabled={!snapshot}>
                <Download className="h-4 w-4" />
                Download PDF Report
              </Button>
              <Button className="bg-emerald-600 hover:bg-emerald-500 text-white">
                <Rocket className="h-4 w-4" />
                Approve Deployment
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950/35 p-3">
      <p className="text-2xl font-semibold text-white">{value}</p>
      <p className="mt-1 text-xs leading-4 text-slate-500">{label}</p>
    </div>
  );
}
