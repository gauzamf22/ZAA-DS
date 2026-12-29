"use client";

import { useState } from "react";
import Link from "next/link";
import { Play, Server } from "lucide-react";
import { getBackendUrl, probeBackendHealth } from "@/lib/backend-client";
import { runPyodideCell, type CellOutput } from "@/lib/pyodide-runner";
import { CodeBlock } from "./CodeBlock";
import { CodeCellEditor } from "./CodeCellEditor";
import { CellOutputRenderer } from "./CellOutputRenderer";
import { MarkdownViewer } from "./MarkdownViewer";
import { AiAssistantPanel } from "./AiAssistantPanel";

export interface MlopsModule {
  id: string;
  number: number;
  title: string;
  level: string;
  definition: string;
  analogy: string;
  mistakes: string[];
  code_language: string;
  code: string;
}

export function MlopsHub({
  title,
  subtitle,
  architectureMermaid,
  modules,
}: {
  title: string;
  subtitle: string;
  architectureMermaid: string;
  modules: MlopsModule[];
}) {
  const [active, setActive] = useState<MlopsModule>(modules[0]);
  const [code, setCode] = useState(modules[0]?.code || "");
  const [outputs, setOutputs] = useState<CellOutput[]>([]);
  const [running, setRunning] = useState(false);

  const runSnippet = async () => {
    setRunning(true);
    setOutputs([]);
    try {
      const h = await probeBackendHealth(1400);
      if (h.ok) {
        try {
          const res = await fetch(`${getBackendUrl()}/api/kernel/execute`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ session_id: `mlops-${active.id}`, code }),
          });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const data = await res.json();
          setOutputs(data.outputs || []);
          return;
        } catch {
          // fallback ke Pyodide WASM
        }
      }
      const res = await runPyodideCell(code);
      setOutputs(res.outputs);
    } catch (err) {
      setOutputs([{ output_type: "error", ename: "ExecError", evalue: String(err), traceback: [] }]);
    } finally {
      setRunning(false);
    }
  };

  const canRunPython = active.code_language === "python" && !active.id.includes("fastapi") && !active.id.includes("gradio");

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{title}</h1>
          <p className="text-sm text-[var(--text-secondary)]">{subtitle}</p>
        </div>
        <Link
          href="/notebook/advanced/a04_mlops_fastapi_onnx_hf_spaces_drift"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-white"
        >
          <Server className="h-4 w-4" />
          <span>Buka Notebook Praktik MLOps & ONNX</span>
        </Link>
      </div>

      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <p className="mb-2 text-xs font-bold uppercase text-[var(--text-secondary)]">Arsitektur MLOps End to End</p>
        <MarkdownViewer content={`\`\`\`mermaid\n${architectureMermaid}\n\`\`\``} />
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="space-y-2 xl:col-span-3">
          {modules.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setActive(m);
                setCode(m.code);
                setOutputs([]);
              }}
              className={`block w-full rounded-xl border p-3 text-left text-xs transition cursor-pointer ${
                active.id === m.id
                  ? "border-[var(--accent)] bg-[var(--accent)]/10"
                  : "border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/50"
              }`}
            >
              <span className="font-mono font-bold text-[var(--accent)]">Tahap {String(m.number).padStart(2, "0")}</span>
              <p className="mt-1 text-sm font-bold text-[var(--text-primary)]">{m.title}</p>
              <span className="mt-1 inline-block text-[10px] text-[var(--text-secondary)]">{m.level}</span>
            </button>
          ))}
        </div>

        <div className="space-y-4 xl:col-span-5">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-3">
            <h2 className="text-lg font-bold">{active.title}</h2>
            <p className="text-sm leading-relaxed">
              <b>Definisi:</b> {active.definition}
            </p>
            <p className="rounded-lg bg-[var(--bg-canvas)] p-3 text-sm leading-relaxed">
              <b>Analogi:</b> {active.analogy}
            </p>
            <div>
              <p className="text-xs font-bold uppercase text-rose-600 dark:text-rose-400">Kesalahan Umum Produksi</p>
              <ul className="mt-1 list-disc space-y-1 pl-4 text-xs text-[var(--text-secondary)]">
                {active.mistakes.map((x, i) => (
                  <li key={i}>{x}</li>
                ))}
              </ul>
            </div>

            {canRunPython ? (
              <div className="pt-2">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase text-[var(--text-secondary)]">Demo Langsung Jalan</span>
                  <button
                    type="button"
                    disabled={running}
                    onClick={() => void runSnippet()}
                    className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5" />
                    <span>{running ? "Menjalankan..." : "Jalankan Demo"}</span>
                  </button>
                </div>
                <CodeCellEditor value={code} onChange={setCode} language="python" minHeight="180px" />
                <CellOutputRenderer outputs={outputs} />
              </div>
            ) : (
              <CodeBlock code={active.code} language={active.code_language} />
            )}
          </div>
        </div>

        <div className="xl:col-span-4">
          <AiAssistantPanel
            title="AI Mentor MLOps & Hugging Face"
            compact
            activeContext={{ page: `MLOps: ${active.title}`, cell_code: code }}
            onInsertCode={(c) => setCode(c)}
          />
        </div>
      </div>
    </div>
  );
}
