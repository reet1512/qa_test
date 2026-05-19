"use client";

import { AlertTriangle, RefreshCw } from "lucide-react";
import { useEffect } from "react";

import { Button } from "@/components/ui/button";

export default function Error({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[AppErrorBoundary]", error);
  }, [error]);

  return (
    <main className="grid min-h-screen place-items-center bg-[#0B1020] px-4 text-slate-100">
      <div className="max-w-lg rounded-xl border border-amber-500/30 bg-slate-900/80 p-6 shadow-2xl">
        <div className="mb-4 flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-amber-500/15 text-amber-300">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-white">Frontend recovered safely</h1>
            <p className="text-sm text-slate-400">A malformed response or render error was isolated.</p>
          </div>
        </div>
        <p className="mb-5 rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-sm leading-6 text-slate-300">
          {error.message || "The UI hit an unexpected state, but the app did not white-screen."}
        </p>
        <Button onClick={reset}>
          <RefreshCw className="h-4 w-4" />
          Retry
        </Button>
      </div>
    </main>
  );
}
