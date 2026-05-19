"use client";

import { useState } from "react";
import { ArrowRight, BrainCircuit, Github, UploadCloud, Zap, ShieldCheck, ClipboardCheck, Sparkles, FileText } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import { AgentsPanel } from "@/components/agents/agents-panel";
import { DeploymentReadinessPanel } from "@/components/deployment/deployment-readiness-panel";
import { CoveragePanel } from "@/components/gdd/coverage-panel";
import { GameplaySystemsPanel } from "@/components/gdd/gameplay-systems-panel";
import { SummaryPanel } from "@/components/gdd/summary-panel";
import { RiskAnalysisPanel } from "@/components/gdd/risk-analysis-panel";
import { JiraPanel } from "@/components/jira/jira-panel";
import { ErrorBoundary } from "@/components/layout/error-boundary";
import { SectionHeading } from "@/components/layout/section-heading";
import { TopNavbar } from "@/components/layout/top-navbar";
import { AnalysisPipeline } from "@/components/pipeline/analysis-pipeline";
import { OperationsFeed } from "@/components/pipeline/operations-feed";
import { UploadFlow } from "@/components/pipeline/upload-flow";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { activeAutonomySignal } from "@/features/qa-orchestration/orchestration-data";
import { analyzeGddWithLocalAI } from "@/services/ai/groq-client";
import { useOrchestrationStore } from "@/store/orchestration-store";

export default function Home() {
  const {
    snapshot,
    setSnapshot,
    uploadLabel,
    setUploadLabel,
    isProcessing,
    setIsProcessing,
    processingStep,
    setProcessingStep,
    hasData
  } = useOrchestrationStore();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const SignalIcon = activeAutonomySignal.icon;

  async function triggerAnalysis() {
    if (!selectedFile) {
      console.warn("[Page] No file selected for analysis");
      return;
    }

    setAnalysisError(null);
    setIsProcessing(true);
    setProcessingStep("Uploading GDD...");

    try {
      console.log("[Page] Starting GDD analysis");
      
      // Simulate file upload progress
      await new Promise((resolve) => setTimeout(resolve, 800));
      setProcessingStep("Extracting document text...");
      
      // Simulate text extraction progress
      await new Promise((resolve) => setTimeout(resolve, 800));
      setProcessingStep("Running local AI analysis...");
      
      // Start the Ollama backend request
      const apiPromise = analyzeGddWithLocalAI({ file: selectedFile });
      
      // Simulate subsequent phases incrementally to show dynamic progress
      let stepIdx = 0;
      const steps = [
        "Running local AI analysis...",
        "Generating QA workflows...",
        "Building Jira tasks...",
        "Calculating deployment readiness..."
      ];
      
      const interval = setInterval(() => {
        if (stepIdx < steps.length - 1) {
          stepIdx++;
          setProcessingStep(steps[stepIdx]);
        }
      }, 1500);

      const nextSnapshot = await apiPromise;
      clearInterval(interval);
      
      setProcessingStep("Calculating deployment readiness...");
      await new Promise((resolve) => setTimeout(resolve, 600));

      console.log("[Page] Analysis complete, updating snapshot");
      setSnapshot(nextSnapshot);
      console.log("[Page] Snapshot updated successfully");
      setProcessingStep("");
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : "Local AI analysis failed";
      console.error("[Page] Analysis error:", errorMsg);
      setAnalysisError(errorMsg);
      setProcessingStep("");
    } finally {
      setIsProcessing(false);
    }
  }

  // Calculate dynamic metrics from snapshot
  const totalTasksCount = snapshot.coveragePlans
    ? snapshot.coveragePlans.reduce((acc, plan) => acc + (plan.tests?.length || 0), 0)
    : 0;

  return (
    <main className="min-h-screen pb-20">
      <TopNavbar />
      <div className="mesh-grid relative">
        <div className="absolute inset-x-0 top-0 h-[520px] bg-gradient-to-b from-blue-500/10 via-transparent to-transparent" />
        
        <section className="relative mx-auto grid min-h-[calc(100vh-4rem)] max-w-[1500px] items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:py-14">
          <motion.div initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <Badge tone="blue" className="mb-5">
              <SignalIcon className="h-3.5 w-3.5 animate-pulse" />
              {hasData ? `${snapshot.agents.length} Specialized AI QA Agents active` : "Ollama Local Engine Mode Active"}
            </Badge>
            <h1 className="max-w-3xl text-5xl font-semibold leading-[1.02] text-white sm:text-6xl lg:text-7xl">
              Agentic QA Orchestrator
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">
              AI transforms unstructured game design documentation into structured, operational QA intelligence, workflow tasks, and release gates.
            </p>
            
            <div className="mt-8 flex flex-wrap gap-3">
              <Button size="lg" onClick={() => {
                const inputEl = document.querySelector('input[type="file"]') as HTMLInputElement;
                inputEl?.click();
              }}>
                <UploadCloud className="h-4 w-4" />
                Upload GDD
              </Button>
              <Button variant="secondary" size="lg" onClick={() => {
                setUploadLabel("github.com/studio/project-atlas");
                setSelectedFile(null); // Clear file to simulate repo connection
              }}>
                <Github className="h-4 w-4" />
                Connect GitHub Repository
              </Button>
            </div>

            {/* Dynamic metrics shown ONLY after upload & analysis */}
            {hasData ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mt-8 grid max-w-2xl gap-3 sm:grid-cols-3"
              >
                <HeroMetric label="Coverage tasks generated" value={String(totalTasksCount)} />
                <HeroMetric label="Deployment Readiness" value={`${snapshot.deployment.score}%`} />
                <HeroMetric label="Agent confidence" value={`${activeAutonomySignal.confidence}%`} />
              </motion.div>
            ) : null}
          </motion.div>

          <div className="space-y-4">
            <UploadFlow
              uploadLabel={uploadLabel}
              selectedFile={selectedFile}
              isAnalyzing={isProcessing}
              processingStep={processingStep}
              error={analysisError}
              onUpload={setUploadLabel}
              onFileSelected={(file) => {
                setSelectedFile(file);
                if (file) {
                  setUploadLabel(file.name);
                } else {
                  setUploadLabel("No document ingested");
                }
              }}
              onAnalyze={triggerAnalysis}
            />
            
            {/* Pipeline shown only when file is selected, processing, or completed */}
            {selectedFile || isProcessing || hasData ? (
              <ErrorBoundary fallbackTitle="Pipeline data could not render">
                <AnalysisPipeline stages={snapshot.pipeline} />
              </ErrorBoundary>
            ) : null}
          </div>
        </section>
      </div>

      <AnimatePresence>
        {/* BEFORE UPLOAD: Show Product Explanation only */}
        {!hasData && !isProcessing && (
          <motion.section 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="mx-auto max-w-[1500px] px-4 sm:px-6"
          >
            <div className="border-t border-slate-800/80 pt-16">
              <h2 className="text-2xl font-semibold text-white mb-2">How it works</h2>
              <p className="text-slate-400 mb-8 max-w-2xl">
                The platform orchestrates QA analysis using specialized local AI models, converting design concepts directly into test coverage.
              </p>
              
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                <ExplanationCard 
                  icon={<FileText className="h-5 w-5 text-blue-400" />}
                  title="1. Parse Game Specs"
                  description="Upload game design docs (GDDs) in PDF, DOCX, or text format. The system extracts structured rules, loops, and systems."
                />
                <ExplanationCard 
                  icon={<BrainCircuit className="h-5 w-5 text-violet-400" />}
                  title="2. Map Systems & Complexity"
                  description="Identifies core systems (combat, inventory, crafting, sync) and calculates mechanical complexity scores."
                />
                <ExplanationCard 
                  icon={<ClipboardCheck className="h-5 w-5 text-emerald-400" />}
                  title="3. Generate Coverage & Tasks"
                  description="AI generates QA coverage lists, tests paths, and constructs Jira-ready tickets containing remediation steps."
                />
                <ExplanationCard 
                  icon={<ShieldCheck className="h-5 w-5 text-amber-400" />}
                  title="4. Verify Release Gate"
                  description="Assesses blockers, unresolved critical areas, and untested features to calculate overall deployment readiness."
                />
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* AFTER UPLOAD: Show Operational Workspace dynamically */}
      {selectedFile || isProcessing || hasData ? (
        <section className="mx-auto max-w-[1500px] space-y-10 px-4 mt-10 sm:px-6">
          <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
            <div>
              <SectionHeading
                eyebrow="Autonomous Workflow"
                title="AI Operations"
                description="The orchestration layer continuously converts design signals into QA actions, documenting verification flows."
              />
              <ErrorBoundary fallbackTitle="Operations feed recovered from malformed AI data">
                <OperationsFeed logs={snapshot.logs} isLoading={isProcessing} />
              </ErrorBoundary>
            </div>
            
            {hasData && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
              >
                <SectionHeading
                  eyebrow="Deployment Intelligence"
                  title="Release Gate"
                  description="Operational readiness is calculated from coverage, risks, blockers and validation status."
                />
                <ErrorBoundary fallbackTitle="Deployment gate data could not render">
                  <DeploymentReadinessPanel
                    readiness={snapshot.deployment}
                    snapshot={snapshot}
                    fileName={selectedFile?.name || uploadLabel}
                  />
                </ErrorBoundary>
              </motion.div>
            )}
          </div>

          {hasData && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="space-y-10"
            >
              <section>
                <SectionHeading
                  eyebrow="Executive summary"
                  title="GDD Executive Analysis"
                  description="An AI summary extracting system rules, loop concepts, and overarching technical pathways."
                />
                <ErrorBoundary fallbackTitle="Executive summary could not render">
                  <SummaryPanel summary={snapshot.summary} />
                </ErrorBoundary>
              </section>

              <section>
                <SectionHeading
                  eyebrow="Security & Desyncs"
                  title="Threat Assessment & Risks"
                  description="Systemic loop desynchronizations and data persistence exploits flagged by the orchestrator."
                />
                <ErrorBoundary fallbackTitle="Risk analysis could not render">
                  <RiskAnalysisPanel risks={snapshot.risks} />
                </ErrorBoundary>
              </section>

              <section>
                <SectionHeading
                  eyebrow="GDD Analysis"
                  title="Gameplay System Extraction"
                  description="AI-generated system cards expose complexity, dependencies, QA coverage and recommended testing scope."
                />
                <ErrorBoundary fallbackTitle="Gameplay systems could not render">
                  <GameplaySystemsPanel systems={snapshot.systems} />
                </ErrorBoundary>
              </section>

              <section>
                <SectionHeading
                  eyebrow="Coverage Planning"
                  title="QA Coverage Generation"
                  description="Coverage plans are organized by gameplay system with risk, priority and assigned AI agent ownership."
                />
                <ErrorBoundary fallbackTitle="Coverage plans could not render">
                  <CoveragePanel plans={snapshot.coveragePlans} />
                </ErrorBoundary>
              </section>

              <section>
                <SectionHeading
                  eyebrow="Issue Generation"
                  title="Jira-Ready Tasks"
                  description="Linear-inspired tickets keep severity, confidence, system context and remediation visible."
                  action={
                    <Button variant="secondary">
                      Review workflow
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  }
                />
                <ErrorBoundary fallbackTitle="Jira tasks could not render">
                  <JiraPanel issues={snapshot.jiraIssues} />
                </ErrorBoundary>
              </section>

              <section>
                <SectionHeading
                  eyebrow="Agent Mesh"
                  title="Autonomous AI Agents"
                  description="Specialized agents coordinate QA planning, regression analysis, performance risk, deployment gates and documentation."
                />
                <ErrorBoundary fallbackTitle="AI agents could not render">
                  <AgentsPanel agents={snapshot.agents} />
                </ErrorBoundary>
              </section>

              <Card className="overflow-hidden">
                <CardContent className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-white">
                      <BrainCircuit className="h-4 w-4 text-violet-300" />
                      Workflow intelligence, ready for studio systems
                    </p>
                    <p className="max-w-3xl text-sm leading-6 text-slate-400">
                      The Lean Spec architecture keeps AI orchestration, Jira generation, GitHub ingestion and deployment gates separated for real enterprise integration.
                    </p>
                  </div>
                  <Button onClick={() => {
                    if (selectedFile) {
                      triggerAnalysis();
                    } else {
                      const inputEl = document.querySelector('input[type="file"]') as HTMLInputElement;
                      inputEl?.click();
                    }
                  }}>
                    <Zap className="h-4 w-4" />
                    Run orchestration
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </section>
      ) : null}
    </main>
  );
}

function HeroMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-700/70 bg-slate-900/60 p-4 backdrop-blur-xl">
      <p className="text-2xl font-semibold text-white">{value}</p>
      <p className="mt-1 text-xs text-slate-400">{label}</p>
    </div>
  );
}

function ExplanationCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950/20 p-5 hover:border-slate-700/60 transition duration-300">
      <div className="mb-4 grid h-10 w-10 place-items-center rounded-xl bg-slate-900 border border-slate-800 text-slate-300">
        {icon}
      </div>
      <h3 className="font-semibold text-white text-base mb-2">{title}</h3>
      <p className="text-sm leading-6 text-slate-400">{description}</p>
    </div>
  );
}
