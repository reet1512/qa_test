"use client";

import { FileText, Sparkles } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";

interface SummaryPanelProps {
  summary?: string | null;
}

export function SummaryPanel({ summary }: SummaryPanelProps) {
  const displaySummary = summary?.trim() || "No GDD summary extracted. Please upload a valid document to see the AI executive summary.";

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full"
    >
      <Card className="relative overflow-hidden border-blue-500/20 bg-slate-950/40 backdrop-blur-xl">
        <div className="absolute -right-20 -top-20 h-40 w-40 rounded-full bg-blue-500/10 blur-3xl" />
        <CardContent className="p-6">
          <div className="flex items-center gap-3 mb-4 text-blue-300">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/10 border border-blue-500/20">
              <FileText className="h-4.5 w-4.5" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider">Executive Summary</p>
              <h3 className="text-sm font-medium text-white flex items-center gap-1.5">
                GDD Orchestration Insights
                <Sparkles className="h-3.5 w-3.5 text-blue-400" />
              </h3>
            </div>
          </div>
          
          <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-4 leading-7 text-sm text-slate-300">
            {displaySummary}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
