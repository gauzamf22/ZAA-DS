"use client";

import { useState } from "react";
import { Play, Sparkles } from "lucide-react";
import { getBackendUrl, probeBackendHealth } from "@/lib/backend-client";
import { runPyodideCell, type CellOutput } from "@/lib/pyodide-runner";
import { CodeCellEditor } from "./CodeCellEditor";
import { CellOutputRenderer } from "./CellOutputRenderer";
import { MarkdownViewer } from "./MarkdownViewer";
import { AiAssistantPanel } from "./AiAssistantPanel";

export interface AlgorithmEntry {
  id: string;
  name: string;
  category: string;
  level: string;
  definition: string;
  analogy: string;
  formula: string;
  mermaid: string;
  when_to_use: string;
  hyperparameters: string[];
  mistakes: string[];
  code: string;
}

export function AlgorithmExplorer({
  title,
  subtitle,
  categories,
  algorithms,
}: {
  title: string;
  subtitle: string;
  categories: string[];
  algorithms: AlgorithmEntry[];
}) {
  const [cat, setCat] = useState("Semua");
  const [active, setActive] = useState<AlgorithmEntry>(algorithms[0]);
  const [code, setCode] = useState(algorithms[0]?.code || "");
  const [outputs, setOutputs] = useState<CellOutput[]>([]);
  const [running, setRunning] = useState(false);
  const [aiTrigger, setAiTrigger] = useState<{ text: string; mode?: "guide" | "code" | "debug"; nonce: number } | null>(null);

  const filtered = algorithms.filter((a) => cat === "Semua" || a.category === cat);

  const pick = (a: AlgorithmEntry) => {
    setActive(a);
    setCode(a.code);
    setOutputs([]);
  };

  const runAlgoCode = async () => {
    setRunning(true);
    setOutputs([]);
    try {
      const h = await probeBackendHealth(1400);
      if (h.ok) {
        try {
          const res = await fetch(`${getBackendUrl()}/api/kernel/execute`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ session_id: `algo-${active.id}`, code }),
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
      setOutputs([{ output_type: "error", ename: "RunError", evalue: String(err), traceback: [] }]);
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="text-sm text-[var(--text-secondary)]">{subtitle}</p>
      </div>

      <div className="flex flex-wrap gap-1.5 text-xs">
        {["Semua", ...categories].map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            className={`rounded-full border px-3 py-1 font-semibold cursor-pointer ${
              cat === c
                ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="space-y-2 xl:col-span-3">
          {filtered.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => pick(a)}
              className={`block w-full rounded-xl border p-3 text-left text-xs transition cursor-pointer ${
                active.id === a.id
                  ? "border-[var(--accent)] bg-[var(--accent)]/10"
                  : "border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/50"
              }`}
            >
              <span className="font-mono text-[10px] font-semibold uppercase text-[var(--accent)]">{a.category}</span>
              <p className="mt-1 text-sm font-bold text-[var(--text-primary)]">{a.name}</p>
              <span className="mt-1 inline-block rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[10px] text-[var(--text-secondary)]">
                {a.level}
              </span>
            </button>
          ))}
        </div>

        <div className="space-y-4 xl:col-span-5">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <span className="font-mono text-xs font-semibold text-[var(--accent)]">
                  {active.category} | {active.level}
                </span>
                <h2 className="mt-1 text-xl font-bold">{active.name}</h2>
              </div>
              <button
                type="button"
                onClick={() =>
                  setAiTrigger({
                    text: `Jelaskan secara mendalam cara kerja, intuisi matematis, dan perbandingan praktis algoritma ${active.name} untuk pemula yang belajar dari nol.`,
                    mode: "guide",
                    nonce: Date.now(),
                  })
                }
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--accent)] px-2.5 py-1.5 text-xs font-semibold text-[var(--accent)] hover:bg-[var(--accent)]/10 cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Tanya AI Bedah Lebih Dalam</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 text-sm">
              <div className="rounded-lg bg-[var(--bg-canvas)] p-3">
                <p className="text-xs font-bold uppercase text-[var(--accent)]">Definisi</p>
                <p className="mt-1 leading-relaxed">{active.definition}</p>
              </div>
              <div className="rounded-lg bg-[var(--bg-canvas)] p-3">
                <p className="text-xs font-bold uppercase text-amber-600 dark:text-amber-400">Analogi</p>
                <p className="mt-1 leading-relaxed">{active.analogy}</p>
              </div>
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
                <p className="text-xs font-bold uppercase text-[var(--text-secondary)]">Rumus Inti</p>
                <p className="mt-1 font-mono text-xs">{active.formula}</p>
              </div>
            </div>

            <div>
              <p className="mb-1 text-xs font-bold uppercase text-[var(--text-secondary)]">Diagram Arsitektur</p>
              <MarkdownViewer content={`\`\`\`mermaid\n${active.mermaid}\n\`\`\``} />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs">
              <div className="rounded-lg border border-[var(--border-subtle)] p-3">
                <p className="font-bold text-[var(--text-primary)]">Hyperparameter Kunci</p>
                <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[var(--text-secondary)]">
                  {active.hyperparameters.map((h, i) => (
                    <li key={i}>{h}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-lg border border-[var(--border-subtle)] p-3">
                <p className="font-bold text-rose-600 dark:text-rose-400">Kesalahan Umum</p>
                <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[var(--text-secondary)]">
                  {active.mistakes.map((m, i) => (
                    <li key={i}>{m}</li>
                  ))}
                </ul>
              </div>
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              <b>Kapan dipakai:</b> {active.when_to_use}
            </p>
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-bold uppercase text-[var(--text-secondary)]">
                Lab Kode Langsung Jalan ({active.name})
              </span>
              <button
                type="button"
                disabled={running}
                onClick={() => void runAlgoCode()}
                className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
              >
                <Play className="h-3.5 w-3.5" />
                <span>{running ? "Menjalankan..." : "Jalankan Kode"}</span>
              </button>
            </div>
            <CodeCellEditor value={code} onChange={setCode} language="python" minHeight="160px" />
            <CellOutputRenderer outputs={outputs} />
          </div>
        </div>

        <div className="xl:col-span-4">
          <AiAssistantPanel
            title="AI Penjelas Algoritma & Arsitektur"
            compact
            activeContext={{ page: "Ensiklopedia Algoritma", algorithm: active.name, cell_code: code }}
            externalPrompt={aiTrigger}
            onInsertCode={(c) => setCode(c)}
          />
        </div>
      </div>
    </div>
  );
}
