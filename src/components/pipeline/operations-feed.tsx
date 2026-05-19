"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Info, Terminal, TriangleAlert, XCircle } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import type { OperationLog } from "@/types/orchestration";
import { normalizeOperationLogs } from "@/utils/normalize-analysis-response";

const levelIcon = {
  success: Check,
  warning: TriangleAlert,
  info: Info,
  danger: XCircle
};

const levelColor = {
  success: "text-emerald-300",
  warning: "text-amber-300",
  info: "text-blue-300",
  danger: "text-red-300"
};

interface OperationsFeedProps {
  logs?: OperationLog[] | null;
  isLoading?: boolean;
}

export function OperationsFeed({ logs, isLoading = false }: OperationsFeedProps) {
  const safeLogs = normalizeOperationLogs(logs);
  const [visibleLogs, setVisibleLogs] = useState<OperationLog[]>(safeLogs.slice(0, 5));
  const feedRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const nextLogs = normalizeOperationLogs(logs);
    if (nextLogs.length === 0) {
      setVisibleLogs([]);
      return;
    }

    setVisibleLogs([nextLogs[0]]);

    let currentIndex = 1;
    const interval = window.setInterval(() => {
      if (currentIndex >= nextLogs.length) {
        window.clearInterval(interval);
        return;
      }

      const next = nextLogs[currentIndex];
      if (next) {
        setVisibleLogs((current) => {
          // Prevent duplicates by checking if the id already exists
          if (current.some((log) => log.id === next.id)) {
            return current;
          }
          return [...current, next];
        });
      }
      currentIndex++;
    }, 1000);

    return () => window.clearInterval(interval);
  }, [logs]);

  useEffect(() => {
    feedRef.current?.scrollTo({ top: feedRef.current.scrollHeight, behavior: "smooth" });
  }, [visibleLogs]);

  return (
    <Card className="overflow-hidden border-blue-400/20 bg-[#070B15]/90">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Terminal className="h-4 w-4 text-blue-300" />
          Live AI Operations Feed
        </CardTitle>
        <motion.span
          className="rounded-full bg-emerald-400/12 px-2.5 py-1 text-xs text-emerald-200"
          animate={{ opacity: [0.55, 1, 0.55] }}
          transition={{ repeat: Infinity, duration: 1.6 }}
        >
          streaming
        </motion.span>
      </CardHeader>
      <CardContent>
        <div ref={feedRef} className="h-[340px] overflow-hidden rounded-xl border border-slate-800 bg-black/35 p-4 font-mono text-sm">
          {isLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 7 }).map((_, index) => (
                <div key={index} className="flex items-center gap-3">
                  <Skeleton className="h-4 w-4 rounded-full" />
                  <Skeleton className="h-4 w-16" />
                  <Skeleton className="h-4 flex-1" />
                </div>
              ))}
            </div>
          ) : visibleLogs.length === 0 ? (
            <EmptyState
              icon={<Terminal className="h-4 w-4" />}
              title="No operations yet"
              description="Upload a GDD to start streaming AI orchestration events."
            />
          ) : (
            <AnimatePresence initial={false}>
              {visibleLogs.filter(Boolean).map((log, index) => {
                const safeLevel = logLevels.includes(log.level) ? log.level : "info";
                const Icon = levelIcon[safeLevel] ?? Info;

                return (
                  <motion.div
                    key={log.id || `generated-${index}`}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="mb-3 flex items-start gap-3"
                  >
                    <Icon className={`mt-0.5 h-4 w-4 ${levelColor[safeLevel]}`} />
                    <span className="w-16 shrink-0 text-slate-500">{log.timestamp || "--:--:--"}</span>
                    <span className="text-slate-200">{log.message || "Processing..."}</span>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          )}
          {!isLoading && visibleLogs.length > 0 ? (
            <motion.div
              className="ml-[6.25rem] h-4 w-2 bg-blue-300"
              animate={{ opacity: [0, 1, 0] }}
              transition={{ repeat: Infinity, duration: 1 }}
            />
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}

const logLevels: OperationLog["level"][] = ["success", "warning", "info", "danger"];
