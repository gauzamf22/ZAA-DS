"use client";

import { useState } from "react";
import { Play, Sparkles } from "lucide-react";
import { getBackendUrl, probeBackendHealth } from "@/lib/backend-client";
import { runPyodideCell, type CellOutput } from "@/lib/pyodide-runner";
import { CodeCellEditor } from "./CodeCellEditor";
import { CellOutputRenderer } from "./CellOutputRenderer";
import { MarkdownViewer } from "./MarkdownViewer";
import { AiAssistantPanel } from "./AiAssistantPanel";

export interface FormulaSymbolRow {
  symbol: string;
  meaning: string;
  python_syntax: string;
}

export interface AlgorithmEntry {
  id: string;
  name: string;
  category: string;
  level: string;
  definition: string;
  analogy: string;
  formula: string;
  formula_breakdown?: FormulaSymbolRow[];
  mermaid: string;
  when_to_use: string;
  hyperparameters: string[];
  mistakes: string[];
  code: string;
}

const CORE_STATISTICS_FORMULAS: Array<{
  title: string;
  category: string;
  latex: string;
  meaning: string;
  pythonSyntax: string;
}> = [
  {
    title: "Rata Rata Sampel (Mean)",
    category: "Statistika Deskriptif",
    latex: "$$\\bar{x} = \\frac{1}{n}\\sum_{i=1}^{n} x_i$$",
    meaning: "Titik tengah nilai data; sensitif terhadap nilai ekstrem (outlier).",
    pythonSyntax: "df['kolom'].mean() atau np.mean(x)",
  },
  {
    title: "Varians & Standar Deviasi Sampel",
    category: "Statistika Deskriptif",
    latex: "$$s^2 = \\frac{1}{n - 1}\\sum_{i=1}^{n}(x_i - \\bar{x})^2, \\qquad s = \\sqrt{s^2}$$",
    meaning: "Mengukur seberapa jauh data menyebar dari rata rata (pembagi n kurang 1 adalah koreksi Bessel).",
    pythonSyntax: "df['kolom'].var(ddof=1) dan df['kolom'].std(ddof=1)",
  },
  {
    title: "Standarisasi Z Score",
    category: "Preprocessing",
    latex: "$$z_i = \\frac{x_i - \\mu}{\\sigma}$$",
    meaning: "Mengubah semua fitur numerik ke skala rata rata 0 dan standar deviasi 1 agar adil untuk Ridge, Lasso, SVM, KNN, dan PCA.",
    pythonSyntax: "StandardScaler().fit_transform(X_train)",
  },
  {
    title: "Korelasi Pearson (r)",
    category: "Hubungan Antar Fitur",
    latex: "$$r = \\frac{\\sum_{i=1}^{n}(x_i - \\bar{x})(y_i - \\bar{y})}{\\sqrt{\\sum_{i=1}^{n}(x_i - \\bar{x})^2}\\sqrt{\\sum_{i=1}^{n}(y_i - \\bar{y})^2}}$$",
    meaning: "Mengukur kekuatan hubungan linier dua fitur numerik dari negatif 1 sampai positif 1.",
    pythonSyntax: "df.corr(method='pearson')",
  },
  {
    title: "Metrik Regresi: MAE, RMSE, dan R Kuadrat",
    category: "Evaluasi Regresi",
    latex: "$$\\text{MAE} = \\frac{1}{n}\\sum |y_i - \\hat{y}_i|, \\quad \\text{RMSE} = \\sqrt{\\frac{1}{n}\\sum (y_i - \\hat{y}_i)^2}, \\quad R^2 = 1 - \\frac{\\sum (y_i - \\hat{y}_i)^2}{\\sum (y_i - \\bar{y})^2}$$",
    meaning: "RMSE memberi hukuman lebih berat pada kesalahan besar dibanding MAE; R kuadrat mengukur proporsi varians yang dijelaskan model.",
    pythonSyntax: "mean_absolute_error(y, pred) | root_mean_squared_error(y, pred) | r2_score(y, pred)",
  },
  {
    title: "Metrik Klasifikasi: Precision, Recall, dan F1",
    category: "Evaluasi Klasifikasi",
    latex: "$$\\text{Precision} = \\frac{TP}{TP + FP}, \\quad \\text{Recall} = \\frac{TP}{TP + FN}, \\quad F_1 = \\frac{2 \\cdot \\text{Precision} \\cdot \\text{Recall}}{\\text{Precision} + \\text{Recall}}$$",
    meaning: "Precision menjaga agar alarm palsu (FP) rendah; Recall menjaga agar kasus positif nyata tidak lolos (FN rendah).",
    pythonSyntax: "precision_score(y, pred) | recall_score(y, pred) | f1_score(y, pred)",
  },
  {
    title: "Uji Hipotesis t Dua Sampel (A/B Testing)",
    category: "Inferensi Statistika",
    latex: "$$t = \\frac{\\bar{x}_1 - \\bar{x}_2}{\\sqrt{\\frac{s_1^2}{n_1} + \\frac{s_2^2}{n_2}}}$$",
    meaning: "Menguji apakah perbedaan rata rata dua kelompok nyata secara statistik (p value di bawah 0,05) atau sekadar kebetulan.",
    pythonSyntax: "from scipy.stats import ttest_ind; stat, pval = ttest_ind(a, b, equal_var=False)",
  },
  {
    title: "Selang Kepercayaan 95 Persen (Confidence Interval)",
    category: "Inferensi Statistika",
    latex: "$$\\text{CI}_{95\\%} = \\bar{x} \\pm 1.96 \\cdot \\frac{s}{\\sqrt{n}}$$",
    meaning: "Rentang estimasi rata rata populasi yang menjadi dasar pengambilan keputusan bisnis yang terukur.",
    pythonSyntax: "scipy.stats.t.interval(0.95, df=len(x)-1, loc=x.mean(), scale=stats.sem(x))",
  },
];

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
  const [viewTab, setViewTab] = useState<"algo" | "stats">("algo");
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

      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2.5">
        <div className="flex flex-wrap gap-2 text-xs">
          <button
            type="button"
            onClick={() => setViewTab("algo")}
            className={`rounded-lg px-3.5 py-1.5 font-semibold cursor-pointer ${
              viewTab === "algo"
                ? "bg-[var(--accent)] text-white"
                : "border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
            }`}
          >
            13 Algoritma & Arsitektur ML/AI
          </button>
          <button
            type="button"
            onClick={() => setViewTab("stats")}
            className={`rounded-lg px-3.5 py-1.5 font-semibold cursor-pointer ${
              viewTab === "stats"
                ? "bg-[var(--accent)] text-white"
                : "border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
            }`}
          >
            Kamus Rumus Statistika & Sintaks Python ({CORE_STATISTICS_FORMULAS.length})
          </button>
        </div>
      </div>

      {viewTab === "stats" ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {CORE_STATISTICS_FORMULAS.map((item) => (
            <div
              key={item.title}
              className="flex flex-col justify-between space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
            >
              <div>
                <span className="rounded bg-[var(--accent)]/12 px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--accent)]">
                  {item.category}
                </span>
                <h2 className="mt-1.5 text-base font-bold">{item.title}</h2>
                <div className="mt-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2">
                  <MarkdownViewer content={item.latex} />
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">{item.meaning}</p>
              </div>
              <div className="rounded-lg bg-[var(--bg-subtle)] px-3 py-2">
                <p className="text-[10px] font-bold uppercase text-[var(--text-secondary)]">Sintaks Python</p>
                <p className="mt-0.5 break-all font-mono text-xs font-semibold text-[var(--accent)]">{item.pythonSyntax}</p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <>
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
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
                <p className="text-xs font-bold uppercase text-[var(--accent)]">Rumus Inti Statistika & Matematis</p>
                <div className="mt-2 overflow-x-auto">
                  <MarkdownViewer content={active.formula} />
                </div>
                {active.formula_breakdown && active.formula_breakdown.length > 0 && (
                  <div className="mt-3 border-t border-[var(--border-subtle)] pt-3">
                    <p className="mb-2 text-[11px] font-bold uppercase text-[var(--text-secondary)]">
                      Peta Simbol Rumus ke Sintaks Python
                    </p>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-[var(--border-subtle)] text-[11px] text-[var(--text-secondary)]">
                            <th className="py-1.5 pr-3">Simbol</th>
                            <th className="py-1.5 pr-3">Arti Statistika</th>
                            <th className="py-1.5">Sintaks Python</th>
                          </tr>
                        </thead>
                        <tbody>
                          {active.formula_breakdown.map((row, ri) => (
                            <tr key={ri} className="border-b border-[var(--border-subtle)]/60 last:border-0">
                              <td className="py-1.5 pr-3 align-top font-semibold whitespace-nowrap">
                                <MarkdownViewer content={row.symbol} />
                              </td>
                              <td className="py-1.5 pr-3 align-top text-[var(--text-secondary)]">{row.meaning}</td>
                              <td className="py-1.5 align-top font-mono text-[11px] text-[var(--accent)] break-words">
                                {row.python_syntax}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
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
        </>
      )}
    </div>
  );
}
