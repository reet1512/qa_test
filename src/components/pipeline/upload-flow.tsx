"use client";

import { useRef } from "react";
import { UploadCloud, Github, FileText, PackageCheck, Cpu } from "lucide-react";
import { motion } from "framer-motion";

import { Button } from "@/components/ui/button";
import { supportedUploadTypes } from "@/services/uploads/upload-service";

interface UploadFlowProps {
  uploadLabel: string;
  selectedFile: File | null;
  isAnalyzing?: boolean;
  processingStep?: string;
  error?: string | null;
  onUpload: (label: string) => void;
  onFileSelected?: (file: File | null) => void;
  onAnalyze?: () => void;
}

export function UploadFlow({
  uploadLabel,
  selectedFile,
  isAnalyzing,
  processingStep,
  error,
  onUpload,
  onFileSelected,
  onAnalyze
}: UploadFlowProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  function handleFile(file?: File) {
    if (!file) {
      console.warn("[UploadFlow] No file provided");
      return;
    }

    console.log(`[UploadFlow] File selected: ${file.name} (${file.type})`);
    onUpload(file.name);
    onFileSelected?.(file);
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden rounded-xl border border-blue-400/20 bg-slate-900/72 p-5 shadow-[0_24px_80px_rgba(59,130,246,0.12)] backdrop-blur-xl"
    >
      <div className="absolute -right-20 -top-20 h-44 w-44 rounded-full bg-blue-500/18 blur-3xl" />
      <div className="relative grid gap-4 lg:grid-cols-[1fr_0.8fr]">
        <div
          className="group flex min-h-48 cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-600 bg-slate-950/38 p-6 text-center transition hover:border-blue-400/70 hover:bg-blue-500/10"
          onClick={() => {
            if (isAnalyzing) return;
            inputRef.current?.click();
          }}
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            if (isAnalyzing) return;
            handleFile(event.dataTransfer.files.item(0) ?? undefined);
          }}
        >
          <input
            ref={inputRef}
            type="file"
            className="hidden"
            accept=".txt,.md,.markdown,.pdf,.docx,.doc"
            onClick={(e) => e.stopPropagation()}
            onChange={(event) => {
              const file = event.target.files?.item(0) ?? undefined;
              handleFile(file);
              event.target.value = ""; // Clear input value so same file can be selected again
            }}
          />
          <UploadCloud className="mb-4 h-10 w-10 text-blue-300 transition group-hover:scale-105" />
          <span className="text-sm font-semibold text-white">Drop GDD, specification or build archive</span>
          <span className="mt-2 max-w-md text-sm leading-6 text-slate-400">
            Current ingestion target: <span className="text-slate-200">{uploadLabel}</span>
          </span>
          {isAnalyzing && processingStep ? (
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-3 text-xs text-blue-300"
            >
              {processingStep}
            </motion.span>
          ) : isAnalyzing ? (
            <span className="mt-3 text-xs text-blue-300">Processing document...</span>
          ) : null}
          {error ? <span className="mt-3 max-w-md text-xs leading-5 text-red-300">{error}</span> : null}
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {supportedUploadTypes.map((type) => (
              <span key={type} className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-xs text-slate-300">
                {type}
              </span>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <Button
            size="lg"
            variant={selectedFile ? "secondary" : "primary"}
            onClick={() => {
              if (isAnalyzing) return;
              inputRef.current?.click();
            }}
            disabled={isAnalyzing}
          >
            <FileText className="h-4 w-4" />
            {selectedFile ? "Change File" : "Upload GDD"}
          </Button>

          <Button
            size="lg"
            onClick={onAnalyze}
            disabled={!selectedFile || isAnalyzing}
            className={`w-full relative transition-all duration-200 ${
              !selectedFile
                ? "bg-slate-800 text-slate-500 cursor-not-allowed opacity-60 border border-slate-700/50 hover:bg-slate-800 hover:text-slate-500"
                : "bg-blue-600 hover:bg-blue-500 text-white shadow-[0_0_20px_rgba(59,130,246,0.3)]"
            }`}
          >
            {isAnalyzing ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Analyzing...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Cpu className="h-4 w-4" />
                Analyze with Local AI
              </span>
            )}
          </Button>

          <Button variant="secondary" size="lg" onClick={() => onUpload("github.com/studio/project-atlas")} disabled={isAnalyzing}>
            <Github className="h-4 w-4" />
            Connect GitHub Repository
          </Button>

          <div className="mt-1 text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/10 px-2.5 py-0.5 text-[10px] font-medium text-blue-300 border border-blue-400/20">
              <span className="h-1 w-1 rounded-full bg-blue-400 animate-pulse" />
              Powered by Llama/Qwen via Ollama
            </span>
          </div>

          <div className="rounded-xl border border-slate-700/70 bg-slate-950/36 p-4 mt-1">
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white">
              <PackageCheck className="h-4 w-4 text-emerald-300" />
              Ingestion Workflow
            </div>
            <div className="space-y-2 text-xs leading-5 text-slate-400">
              <p>Extract game systems from docs, diffs, and build metadata.</p>
              <p>Create Jira-ready QA coverage and deployment gate intelligence.</p>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
