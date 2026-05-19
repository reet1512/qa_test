"use client";

import { useState } from "react";
import { ExternalLink, ShieldCheck, X, Cpu, CheckCircle2, RotateCw } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import type { JiraIssue } from "@/types/orchestration";
import { riskTone } from "@/utils/format";

export function JiraPanel({ issues }: { issues?: JiraIssue[] | null }) {
  const safeIssues = Array.isArray(issues) ? issues.filter(Boolean) : [];
  const [activeRemediationIssue, setActiveRemediationIssue] = useState<JiraIssue | null>(null);
  const [isGeneratingPlan, setIsGeneratingPlan] = useState(false);
  const [planSteps, setPlanSteps] = useState<{
    remediation: string[];
    validation: string[];
    retesting: string[];
  } | null>(null);

  if (safeIssues.length === 0) {
    return <EmptyState title="No Jira tasks generated yet" description="Validated AI findings will be converted into Jira-ready tasks." />;
  }

  function handleTriggerRemediation(issue: JiraIssue) {
    setActiveRemediationIssue(issue);
    setIsGeneratingPlan(true);
    setPlanSteps(null);

    // Simulate AI generation process
    setTimeout(() => {
      const system = issue.system || "Gameplay Subsystem";
      const title = issue.title.toLowerCase();

      // Customize content depending on the title
      let remediation = [
        `Enforce strict server-side authority for all ${system} interactions.`,
        `Add verification guards validating payload checksums on network packets.`,
        `Implement synchronization sanity checks before state changes are stored.`
      ];
      let validation = [
        `Verify save persistence state alignment after client network disconnection.`,
        `Simulate high-concurrency race condition scenarios across client-side ticks.`,
        `Assert transaction validity gates return failure on modified local memory values.`
      ];
      let retesting = [
        `Execute automated regression suite targeting ${system} interactions.`,
        `Perform boundary checks validating synchronization behavior under latency spikes.`,
        `Run security verification scans targeting parameter tampering exploits.`
      ];

      if (title.includes("duplicate") || title.includes("item") || title.includes("inventory")) {
        remediation = [
          `Add strict server-side inventory verification authority.`,
          `Validate database save synchronization hooks under concurrent actions.`,
          `Implement transaction rollback prevention guards on inventory trades.`
        ];
        validation = [
          `Run latency simulation tests during item transactions.`,
          `Verify database locking states prevent transaction overlap exploits.`,
          `Assert character state persistence updates are linear.`
        ];
        retesting = [
          `Run persistence regression tests.`,
          `Execute duplicate-exploit verification scripts.`,
          `Verify rollbacks are executed under db transaction failure states.`
        ];
      }

      setPlanSteps({ remediation, validation, retesting });
      setIsGeneratingPlan(false);
    }, 1200);
  }

  return (
    <>
      <div className="grid gap-4 lg:grid-cols-3">
        {safeIssues.map((issue, index) => (
          <motion.div
            key={issue.id}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.05 }}
          >
            <Card className="h-full border-slate-800 bg-slate-900/40 hover:border-slate-700/80 transition-all duration-300">
              <CardContent className="flex flex-col justify-between h-full p-5">
                <div>
                  <div className="mb-4 flex items-start justify-between">
                    <div>
                      <p className="text-xs font-semibold text-blue-300">{issue.id}</p>
                      <h3 className="mt-2 text-base font-semibold leading-6 text-white">{issue.title}</h3>
                    </div>
                    <span className={`rounded-full border px-2.5 py-1 text-xs shrink-0 ${riskTone(issue.severity)}`}>
                      {issue.severity}
                    </span>
                  </div>
                  <div className="space-y-2 text-xs border-y border-slate-800/85 py-3 my-3">
                    <Row label="Confidence" value={`${issue.confidence}%`} />
                    <Row label="System" value={issue.system} />
                    <Row label="Agent" value={issue.agentOwner} />
                    <Row label="Status" value={issue.status} />
                  </div>
                  <p className="text-xs leading-5 text-slate-400 mt-2 min-h-10">{issue.remediation}</p>
                </div>
                
                <div>
                  <div className="mt-5 flex gap-2">
                    <Button size="sm" variant="secondary" className="flex-1">
                      <ExternalLink className="h-3.5 w-3.5" />
                      View Ticket
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => handleTriggerRemediation(issue)}
                      className="bg-blue-600 hover:bg-blue-500 text-white flex-1 text-xs px-1"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Generate Remediation Plan
                    </Button>
                  </div>
                  <div className="mt-3 flex justify-between items-center">
                    <Badge tone="violet">Jira-ready payload</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Remediation Intelligence Dialog */}
      <AnimatePresence>
        {activeRemediationIssue && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                if (isGeneratingPlan) return;
                setActiveRemediationIssue(null);
              }}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-md"
            />

            {/* Dialog Panel */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 16 }}
              transition={{ duration: 0.2 }}
              className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-blue-400/20 bg-slate-900 shadow-[0_24px_70px_rgba(0,0,0,0.8)]"
            >
              {/* Header Gradient */}
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-violet-500" />
              
              <div className="p-6">
                {/* Dialog Header */}
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-2.5">
                    <div className="rounded-lg bg-blue-500/10 p-2 text-blue-400 border border-blue-500/20">
                      <Cpu className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="text-lg font-semibold text-white">Remediation Intelligence</h2>
                      <p className="text-xs text-slate-400 mt-0.5">AI-assisted QA operations plan</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setActiveRemediationIssue(null)}
                    disabled={isGeneratingPlan}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {/* Content */}
                <div className="mt-6 min-h-[220px]">
                  {isGeneratingPlan ? (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                      <RotateCw className="h-8 w-8 text-blue-400 animate-spin mb-4" />
                      <p className="text-sm text-slate-300 font-medium">Generating operational remediation plan...</p>
                      <p className="text-xs text-slate-500 mt-1.5">Analyzing GDD systems, dependencies, and risk models</p>
                    </div>
                  ) : planSteps ? (
                    <div className="space-y-6">
                      {/* Ticket Info */}
                      <div className="rounded-lg bg-slate-950/40 border border-slate-800/80 p-3.5">
                        <span className="text-xs font-semibold text-blue-300">{activeRemediationIssue.id}</span>
                        <h4 className="text-sm font-semibold text-slate-200 mt-1">{activeRemediationIssue.title}</h4>
                      </div>

                      {/* Remediation Suggestions */}
                      <div>
                        <h5 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Remediation Suggestions</h5>
                        <ul className="space-y-2">
                          {planSteps.remediation.map((step, i) => (
                            <li key={i} className="flex items-start gap-2.5 text-sm text-slate-300">
                              <CheckCircle2 className="h-4 w-4 text-blue-400 shrink-0 mt-0.5" />
                              <span>{step}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Validation Workflows */}
                      <div>
                        <h5 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Suggested Validation Workflows</h5>
                        <ul className="space-y-2">
                          {planSteps.validation.map((step, i) => (
                            <li key={i} className="flex items-start gap-2.5 text-sm text-slate-300">
                              <CheckCircle2 className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5" />
                              <span>{step}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* QA Retesting Plans */}
                      <div>
                        <h5 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Suggested QA Retesting Plans</h5>
                        <ul className="space-y-2">
                          {planSteps.retesting.map((step, i) => (
                            <li key={i} className="flex items-start gap-2.5 text-sm text-slate-300">
                              <CheckCircle2 className="h-4 w-4 text-violet-400 shrink-0 mt-0.5" />
                              <span>{step}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ) : null}
                </div>

                {/* Footer Buttons */}
                {!isGeneratingPlan && (
                  <div className="mt-6 flex justify-end gap-3 border-t border-slate-800/80 pt-4">
                    <Button variant="secondary" onClick={() => setActiveRemediationIssue(null)}>
                      Close
                    </Button>
                    <Button
                      onClick={() => {
                        // Simulation toast or action
                        setActiveRemediationIssue(null);
                      }}
                      className="bg-blue-600 hover:bg-blue-500 text-white"
                    >
                      Sync to Jira Ticket
                    </Button>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-slate-500">{label}</span>
      <span className="text-right font-medium text-slate-200">{value}</span>
    </div>
  );
}
