"use client";

import { ShieldAlert, AlertTriangle, CheckCircle2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";

interface RiskAnalysisPanelProps {
  risks?: string[] | null;
}

export function RiskAnalysisPanel({ risks }: RiskAnalysisPanelProps) {
  const hasRisks = Array.isArray(risks) && risks.length > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full"
    >
      <Card className="relative overflow-hidden border-amber-500/20 bg-slate-950/40 backdrop-blur-xl">
        <div className="absolute -right-20 -top-20 h-40 w-40 rounded-full bg-amber-500/10 blur-3xl" />
        <CardContent className="p-6">
          <div className="flex items-center gap-3 mb-4 text-amber-300">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 border border-amber-500/20">
              <ShieldAlert className="h-4.5 w-4.5" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider">Threat Assessment</p>
              <h3 className="text-sm font-medium text-white">System Risk Detection</h3>
            </div>
          </div>

          <div className="space-y-3">
            {hasRisks ? (
              risks.map((risk, idx) => (
                <div 
                  key={idx} 
                  className="flex items-start gap-3 rounded-xl border border-slate-800 bg-slate-950/50 p-4 transition-colors hover:border-amber-500/30"
                >
                  <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
                  <div className="text-sm leading-6 text-slate-300">
                    <span className="font-semibold text-white mr-1.5">Risk #{idx + 1}:</span>
                    {risk}
                  </div>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center rounded-xl border border-slate-800 bg-slate-950/50 p-8 text-center">
                <CheckCircle2 className="h-10 w-10 text-emerald-400 mb-3" />
                <p className="text-sm font-medium text-white">No Critical Risks Extracted</p>
                <p className="mt-1 text-xs text-slate-450 max-w-sm">
                  Upload a complete game design document to detect potential system conflicts or edge cases.
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
