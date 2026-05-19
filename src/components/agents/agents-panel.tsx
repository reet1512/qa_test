"use client";

import { Activity, Bot, CircleDot } from "lucide-react";
import { motion } from "framer-motion";

import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Progress } from "@/components/ui/progress";
import type { AIAgent } from "@/types/orchestration";

export function AgentsPanel({ agents }: { agents?: AIAgent[] | null }) {
  const safeAgents = Array.isArray(agents) ? agents.filter(Boolean) : [];

  if (safeAgents.length === 0) {
    return <EmptyState title="No agents assigned yet" description="Agents will activate once analysis produces workflow tasks." />;
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {safeAgents.map((agent, index) => (
        <motion.div key={agent.id} initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.04 }}>
          <Card className="h-full">
            <CardContent>
              <div className="flex items-start gap-3">
                <div className="relative grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-blue-500/12 text-blue-200">
                  <Bot className="h-5 w-5" />
                  <motion.span
                    className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-emerald-400"
                    animate={{ scale: [1, 1.45, 1], opacity: [0.7, 1, 0.7] }}
                    transition={{ repeat: Infinity, duration: 1.8 }}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="truncate font-semibold text-white">{agent.name}</h3>
                    <span className="flex items-center gap-1 text-xs text-emerald-300">
                      <CircleDot className="h-3 w-3" />
                      {agent.status}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-400">{agent.activity}</p>
                </div>
              </div>
              <div className="mt-5 rounded-xl border border-slate-800 bg-slate-950/35 p-3">
                <p className="mb-2 flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-slate-500">
                  <Activity className="h-3.5 w-3.5" />
                  Current task
                </p>
                <p className="text-sm leading-6 text-slate-200">{agent.currentTask}</p>
              </div>
              <div className="mt-4 flex items-center gap-3">
                <Progress value={agent.health} indicatorClassName="from-emerald-400 to-blue-400" />
                <span className="text-sm font-medium text-white">{agent.health}%</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}
