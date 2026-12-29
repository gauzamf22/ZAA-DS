"use client";

import { useState } from "react";
import Link from "next/link";
import { Flame, Play } from "lucide-react";
import { getBackendUrl, probeBackendHealth } from "@/lib/backend-client";
import type { CellOutput } from "@/lib/pyodide-runner";
import { CodeCellEditor } from "./CodeCellEditor";
import { CellOutputRenderer } from "./CellOutputRenderer";
import { MarkdownViewer } from "./MarkdownViewer";
import { AiAssistantPanel } from "./AiAssistantPanel";

export interface BigDataModule {
  id: string;
  number: number;
  title: string;
  definition: string;
  analogy: string;
  key_takeaways: string[];
  code: string;
}

export function BigDataHub({
  title,
  subtitle,
  architectureMermaid,
  modules,
}: {
  title: string;
  subtitle: string;
  architectureMermaid: string;
  modules: BigDataModule[];
}) {
  const [active, setActive] = useState<BigDataModule>(modules[0]);
  const [code, setCode] = useState(modules[0]?.code || "");
  const [outputs, setOutputs] = useState<CellOutput[]>([]);
  const [running, setRunning] = useState(false);

  const runDemo = async () => {
    setRunning(true);
    setOutputs([]);
    try {
      const h = await probeBackendHealth();
      if (!h.ok) {
        setOutputs([
          {
            output_type: "error",
            ename: "LocalBackendRequired",
            evalue: "Benchmark Big Data 1,74 juta baris Parquet dan GPU RTX 4050 memerlukan Backend FastAPI lokal menyala (docker compose up).",
            traceback: [],
          },
        ]);
        return;
      }
      const res = await fetch(`${getBackendUrl()}/api/kernel/execute`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ session_id: `bigdata-${active.id}`, code }),
      });
      const data = await res.json();
      setOutputs(data.outputs || []);
    } catch {
      setOutputs([
        {
          output_type: "error",
          ename: "LocalBackendRequired",
          evalue: "Benchmark Big Data 1,74 juta baris Parquet dan GPU RTX 4050 memerlukan Backend Docker lokal menyala (docker compose up).",
          traceback: [],
        },
      ]);
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">{title}</h1>
          <p className="text-sm text-[var(--text-secondary)]">{subtitle}</p>
        </div>
        <div className="flex gap-2 text-xs">
          <Link href="/sql" className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 font-semibold">
            10 Latihan SQL DuckDB
          </Link>
          <Link
            href="/notebook/advanced/a07_big_data_duckdb_polars_parquet_gpu_tuning"
            className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent)] px-3 py-2 font-semibold text-white"
          >
            <Flame className="h-3.5 w-3.5" />
            <span>Buka Notebook Big Data & GPU</span>
          </Link>
        </div>
      </div>

      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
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
              className={`block w-full rounded-xl border p-3 text-left text-xs cursor-pointer ${
                active.id === m.id
                  ? "border-[var(--accent)] bg-[var(--accent)]/10"
                  : "border-[var(--border-subtle)] bg-[var(--bg-surface)]"
              }`}
            >
              <span className="font-mono font-bold text-[var(--accent)]">Modul 0{m.number}</span>
              <p className="mt-1 text-sm font-bold">{m.title}</p>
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
            <ul className="list-disc space-y-1 pl-5 text-xs text-[var(--text-secondary)]">
              {active.key_takeaways.map((k, i) => (
                <li key={i}>{k}</li>
              ))}
            </ul>
            <div className="pt-2">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-bold uppercase text-[var(--text-secondary)]">Benchmark & Kode GPU Langsung Jalan</span>
                <button
                  type="button"
                  disabled={running}
                  onClick={() => void runDemo()}
                  className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>{running ? "Menjalankan di Lokal/GPU..." : "Jalankan Benchmark"}</span>
                </button>
              </div>
              <CodeCellEditor value={code} onChange={setCode} language="python" minHeight="180px" />
              <CellOutputRenderer outputs={outputs} />
            </div>
          </div>
        </div>

        <div className="xl:col-span-4">
          <AiAssistantPanel
            title="AI Coach Big Data & GPU RTX 4050"
            compact
            activeContext={{ page: `Big Data: ${active.title}`, cell_code: code }}
            onInsertCode={(c) => setCode(c)}
          />
        </div>
      </div>
    </div>
  );
}
