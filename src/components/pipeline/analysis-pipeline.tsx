"use client";

import { CheckCircle2, Clock3, Loader2, TriangleAlert } from "lucide-react";
import { motion } from "framer-motion";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import type { PipelineStage, WorkflowStatus } from "@/types/orchestration";
import { normalizePipeline } from "@/utils/normalize-analysis-response";

const statusIcons: Record<WorkflowStatus, typeof CheckCircle2> = {
  complete: CheckCircle2,
  processing: Loader2,
  warning: TriangleAlert,
  queued: Clock3
};

export function AnalysisPipeline({ stages }: { stages?: PipelineStage[] | null }) {
  const safeStages = normalizePipeline(stages);

  return (
    <Card>
      <CardHeader>
        <CardTitle>AI Analysis Pipeline</CardTitle>
        <span className="text-xs text-slate-400">Live orchestration graph</span>
      </CardHeader>
      <CardContent>
        <div className="grid gap-3 lg:grid-cols-6">
          {safeStages.map((stage, index) => {
            const Icon = stage.icon;
            const StatusIcon = statusIcons[stage.status];
            const active = stage.status === "processing" || stage.status === "warning";

            return (
              <motion.div
                key={stage.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.07 }}
                className="relative rounded-xl border border-slate-700/70 bg-slate-950/38 p-4"
              >
                {active ? (
                  <motion.div
                    className="absolute inset-0 rounded-xl border border-blue-400/50 shadow-[0_0_34px_rgba(59,130,246,0.22)]"
                    animate={{ opacity: [0.35, 0.9, 0.35] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                  />
                ) : null}
                <div className="relative">
                  <div className="mb-4 flex items-center justify-between">
                    <div className="grid h-10 w-10 place-items-center rounded-xl bg-slate-800 text-blue-300">
                      <Icon className="h-5 w-5" />
                    </div>
                    <StatusIcon className={`h-4 w-4 ${stage.status === "processing" ? "animate-spin text-blue-300" : stage.status === "warning" ? "text-amber-300" : stage.status === "complete" ? "text-emerald-300" : "text-slate-500"}`} />
                  </div>
                  <p className="min-h-10 text-sm font-medium leading-5 text-white">{stage.name}</p>
                  <div className="mt-4 flex items-center gap-2">
                    <Progress value={stage.progress} className="h-1.5" />
                    <span className="w-8 text-right text-xs text-slate-400">{stage.progress}%</span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
