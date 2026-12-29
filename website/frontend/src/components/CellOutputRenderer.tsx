"use client";

import { Bug } from "lucide-react";
import type { CellOutput } from "@/lib/pyodide-runner";

interface CellOutputRendererProps {
  outputs: CellOutput[];
  onDebugError?: (errorText: string) => void;
}

export function CellOutputRenderer({ outputs, onDebugError }: CellOutputRendererProps) {
  if (!outputs || outputs.length === 0) return null;

  return (
    <div className="mt-2.5 min-w-0 max-w-full space-y-2 overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
      {outputs.map((out, idx) => {
        if (out.output_type === "stream") {
          const isErr = out.name === "stderr";
          return (
            <pre
              key={idx}
              className={`max-h-80 overflow-auto whitespace-pre-wrap rounded p-2 font-mono text-xs leading-relaxed ${
                isErr ? "bg-amber-500/10 text-amber-800 dark:text-amber-300" : "text-[var(--text-primary)]"
              }`}
            >
              {out.text}
            </pre>
          );
        }

        if (out.output_type === "error") {
          const fullErr = `${out.ename}: ${out.evalue}\n${(out.traceback || []).join("\n")}`;
          return (
            <div key={idx} className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-3">
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                <span className="min-w-0 break-words font-mono text-xs font-bold text-rose-700 dark:text-rose-300">
                  {out.ename}: {out.evalue}
                </span>
                {onDebugError && (
                  <button
                    type="button"
                    onClick={() => onDebugError(fullErr)}
                    className="inline-flex items-center gap-1 rounded-md bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-700 cursor-pointer"
                  >
                    <Bug className="h-3.5 w-3.5" />
                    <span>Debug Error ke AI</span>
                  </button>
                )}
              </div>
              {out.traceback && out.traceback.length > 0 && (
                <pre className="max-h-60 overflow-auto whitespace-pre-wrap font-mono text-[11px] text-rose-900 dark:text-rose-200">
                  {out.traceback.join("\n")}
                </pre>
              )}
            </div>
          );
        }

        const data = out.data || {};
        if (data["image/png"]) {
          return (
            <div key={idx} className="overflow-x-auto rounded bg-white p-2">
              <img
                src={`data:image/png;base64,${data["image/png"]}`}
                alt="Output grafik notebook"
                className="max-w-full h-auto"
              />
            </div>
          );
        }
        if (data["image/svg+xml"]) {
          return (
            <div
              key={idx}
              className="overflow-x-auto rounded bg-white p-2"
              dangerouslySetInnerHTML={{ __html: data["image/svg+xml"] }}
            />
          );
        }
        if (data["text/html"]) {
          return (
            <div
              key={idx}
              className="df-output max-h-96 overflow-auto rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2"
              dangerouslySetInnerHTML={{ __html: data["text/html"] }}
            />
          );
        }
        if (data["text/plain"]) {
          return (
            <pre key={idx} className="max-h-72 overflow-auto whitespace-pre-wrap font-mono text-xs text-[var(--text-primary)]">
              {data["text/plain"]}
            </pre>
          );
        }
        return null;
      })}
    </div>
  );
}
