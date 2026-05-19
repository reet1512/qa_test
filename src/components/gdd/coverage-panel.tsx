"use client";

import { ClipboardCheck, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Progress } from "@/components/ui/progress";
import type { QACoveragePlan } from "@/types/orchestration";
import { riskTone } from "@/utils/format";

export function CoveragePanel({ plans }: { plans?: QACoveragePlan[] | null }) {
  const safePlans = Array.isArray(plans) ? plans.filter(Boolean) : [];

  if (safePlans.length === 0) {
    return <EmptyState title="No QA coverage plans yet" description="AI-generated coverage will appear after GDD analysis." />;
  }

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      {safePlans.map((plan, index) => (
        <motion.div key={plan.id} initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.06 }}>
          <Card className="h-full">
            <CardContent>
              <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-white">{plan.system}</h3>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
                    <Sparkles className="h-3.5 w-3.5 text-violet-300" />
                    Assigned to {plan.agent}
                  </p>
                </div>
                <span className={`rounded-full border px-2.5 py-1 text-xs ${riskTone(plan.priority)}`}>{plan.priority}</span>
              </div>
              <div className="mb-5 flex items-center gap-3">
                <Progress value={plan.coverage} />
                <span className="text-sm font-medium text-white">{plan.coverage}%</span>
              </div>
              <div className="space-y-3">
                {(Array.isArray(plan.tests) ? plan.tests : []).map((test) => (
                  <div key={test} className="flex gap-3 rounded-xl border border-slate-800 bg-slate-950/35 p-3 text-sm text-slate-300">
                    <ClipboardCheck className="mt-0.5 h-4 w-4 shrink-0 text-blue-300" />
                    {test}
                  </div>
                ))}
              </div>
              <Badge tone="slate" className="mt-5">Estimated risk {plan.estimatedRisk}%</Badge>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}
