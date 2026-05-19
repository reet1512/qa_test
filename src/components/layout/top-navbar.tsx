"use client";

import { Bell, ChevronDown, Cloud, Hexagon, Shield } from "lucide-react";
import { motion } from "framer-motion";

import { Button } from "@/components/ui/button";

export function TopNavbar() {
  return (
    <motion.header
      initial={{ y: -16, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="sticky top-0 z-50 border-b border-slate-800/80 bg-[#0B1020]/78 px-4 backdrop-blur-2xl sm:px-6"
    >
      <div className="mx-auto flex h-16 max-w-[1500px] items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-blue-300/30 bg-gradient-to-br from-blue-500 to-violet-500 shadow-[0_0_28px_rgba(59,130,246,0.35)]">
            <Hexagon className="h-5 w-5 text-white" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">Agentic QA</p>
            <p className="hidden text-xs text-slate-400 sm:block">Orchestration Console</p>
          </div>
        </div>

        <div className="hidden items-center gap-2 rounded-full border border-slate-700/70 bg-slate-900/70 px-3 py-2 text-sm text-slate-200 md:flex">
          <Shield className="h-4 w-4 text-blue-300" />
          <span className="text-slate-400">Current Project</span>
          <span className="font-medium text-white">Project Atlas</span>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" className="hidden sm:inline-flex">
            <Shield className="h-4 w-4 text-emerald-400" />
            On-Device AI
            <ChevronDown className="h-3.5 w-3.5" />
          </Button>
          <Button variant="ghost" size="icon" aria-label="Notifications">
            <Bell className="h-4 w-4" />
          </Button>
          <div className="grid h-9 w-9 place-items-center rounded-full border border-violet-300/30 bg-gradient-to-br from-violet-500 to-blue-500 text-xs font-semibold text-white">
            QA
          </div>
        </div>
      </div>
    </motion.header>
  );
}
