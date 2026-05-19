"use client";

import { GitBranch, Gauge } from "lucide-react";
import { motion } from "framer-motion";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Progress } from "@/components/ui/progress";
import type { GameplaySystem } from "@/types/orchestration";

export function GameplaySystemsPanel({ systems }: { systems?: GameplaySystem[] | null }) {
  const safeSystems = Array.isArray(systems) ? systems.filter(Boolean) : [];

  if (safeSystems.length === 0) {
    return <EmptyState title="No gameplay systems extracted yet" description="Upload a readable GDD to generate system cards." />;
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {safeSystems.map((system, index) => (
        <motion.div key={system.id} initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.04 }}>
          <Card className="h-full transition hover:border-blue-400/40 hover:shadow-[0_22px_70px_rgba(59,130,246,0.13)]">
            <CardContent>
              <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-white">{system.name}</h3>
                  <p className="mt-1 text-xs text-slate-400">AI extracted gameplay system</p>
                </div>
                <Badge tone={system.riskScore >= 75 ? "amber" : "blue"}>Risk {system.riskScore}</Badge>
              </div>

              <div className="space-y-4">
                <Metric label="Complexity" value={system.complexityScore} />
                <Metric label="QA coverage" value={system.qaCoverage} />
              </div>

              <div className="mt-5 flex flex-wrap gap-2">
                {(Array.isArray(system.dependencies) ? system.dependencies : []).map((dependency) => (
                  <span key={dependency} className="inline-flex items-center gap-1 rounded-full bg-slate-800/80 px-2.5 py-1 text-xs text-slate-300">
                    <GitBranch className="h-3 w-3 text-slate-500" />
                    {dependency}
                  </span>
                ))}
              </div>

              <p className="mt-5 text-sm leading-6 text-slate-400">{system.recommendedScope}</p>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-xs">
        <span className="flex items-center gap-1.5 text-slate-400">
          <Gauge className="h-3.5 w-3.5" />
          {label}
        </span>
        <span className="font-medium text-slate-200">{value}%</span>
      </div>
      <Progress value={value} className="h-1.5" />
    </div>
  );
}
