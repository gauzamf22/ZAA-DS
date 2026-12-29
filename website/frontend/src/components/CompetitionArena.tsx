"use client";

import { useEffect, useState } from "react";
import { Award, CheckCircle2, Play, Trophy } from "lucide-react";
import { getBackendUrl, probeBackendHealth } from "@/lib/backend-client";
import { runPyodideCell, type CellOutput } from "@/lib/pyodide-runner";
import { CodeCellEditor } from "./CodeCellEditor";
import { CellOutputRenderer } from "./CellOutputRenderer";
import { AiAssistantPanel } from "./AiAssistantPanel";

interface CompetitionItem {
  id: string;
  title: string;
  badge: string;
  metric: string;
  train_path: string;
  test_path: string;
  target: string;
  rules: string[];
  starter_code: string;
}

interface CaseItem {
  id: string;
  number: number;
  level: string;
  phase: string;
  dataset: string;
  title: string;
  business_context: string;
  objective: string;
  starter_code: string;
  rubric: string[];
}

interface LeaderboardEntry {
  id: number;
  label: string;
  notes: string;
  roc_auc: number;
  pr_auc: number;
  f1: number;
  log_loss: number;
  created_at: string;
}

interface CompetitionArenaProps {
  competitions: CompetitionItem[];
  cases: CaseItem[];
  interviewMarkdown: string;
}

export function CompetitionArena({ competitions, cases, interviewMarkdown }: CompetitionArenaProps) {
  const [section, setSection] = useState<"ara" | "cases" | "interview">("ara");
  const comp = competitions[0];
  const [activeCase, setActiveCase] = useState<CaseItem>(cases[0]);
  const [code, setCode] = useState<string>(comp?.starter_code || "");
  const [outputs, setOutputs] = useState<CellOutput[]>([]);
  const [running, setRunning] = useState(false);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [subLabel, setSubLabel] = useState("Baseline LightGBM v1");
  const [subMsg, setSubMsg] = useState("");
  const [hasFastApi, setHasFastApi] = useState(true);

  useEffect(() => {
    void probeBackendHealth().then((h) => {
      setHasFastApi(h.ok);
      if (h.ok && comp) {
        fetch(`${getBackendUrl()}/api/competitions/${comp.id}/leaderboard`)
          .then((r) => (r.ok ? r.json() : { entries: [] }))
          .then((d) => setLeaderboard(d.entries || []))
          .catch(() => {});
      }
    });
  }, [comp]);

  const runCode = async (src: string, sessionId: string) => {
    setRunning(true);
    setOutputs([]);
    try {
      if (hasFastApi) {
        const res = await fetch(`${getBackendUrl()}/api/kernel/execute`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ session_id: sessionId, code: src }),
        });
        const data = await res.json();
        setOutputs(data.outputs || []);
      } else {
        const res = await runPyodideCell(src);
        setOutputs(res.outputs);
      }
    } catch (err) {
      setOutputs([{ output_type: "error", ename: "ExecError", evalue: String(err), traceback: [] }]);
    } finally {
      setRunning(false);
    }
  };

  const evaluateAraSubmission = async () => {
    if (!hasFastApi || !comp) {
      setSubMsg("Penilaian submission terhadap private ground truth membutuhkan Backend FastAPI lokal.");
      return;
    }
    setSubMsg("Memvalidasi dan menilai reports/submission_ara.csv...");
    try {
      const res = await fetch(`${getBackendUrl()}/api/competitions/${comp.id}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ competition_id: comp.id, label: subLabel, use_reports_file: true }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setSubMsg(data.detail || JSON.stringify(data.validation?.errors || "Submission belum valid."));
      } else {
        setLeaderboard(data.leaderboard || []);
        setSubMsg(`Tercatat di Leaderboard! ROC AUC: ${data.metrics.roc_auc} | PR AUC: ${data.metrics.pr_auc}`);
      }
    } catch (err) {
      setSubMsg(String(err));
    }
  };

  const interviewLines = interviewMarkdown
    .split(/\r?\n/)
    .filter((l) => /^\d+\.\s+/.test(l.trim()))
    .map((l) => l.trim());

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Arena Kompetisi ARA, 12 Studi Kasus, dan Latihan Interview</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Latihan kompetisi ala Kaggle lengkap dengan papan peringkat eksperimen pribadi, studi kasus end to end, dan bank wawancara.
        </p>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-[var(--border-subtle)] pb-2 text-sm">
        {(
          [
            ["ara", "Simulasi ARA & Leaderboard"],
            ["cases", `12 Studi Kasus Data Science`],
            ["interview", `Bank Soal Interview (${interviewLines.length})`],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setSection(id);
              setOutputs([]);
              if (id === "ara" && comp) setCode(comp.starter_code);
              if (id === "cases") setCode(activeCase.starter_code);
            }}
            className={`rounded-lg px-3.5 py-1.5 font-semibold cursor-pointer ${
              section === id ? "bg-[var(--accent)] text-white" : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {section === "ara" && comp && (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          <div className="space-y-4 xl:col-span-8">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <div className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-amber-600" />
                <h2 className="text-lg font-bold">{comp.title}</h2>
              </div>
              <p className="mt-1 text-xs font-mono text-[var(--text-secondary)]">
                Metrik: {comp.metric} | Train: {comp.train_path} | Test: {comp.test_path}
              </p>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
                {comp.rules.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-bold">Notebook Starter Kompetisi (Jalankan untuk Membuat Submission)</span>
                <button
                  type="button"
                  disabled={running}
                  onClick={() => void runCode(code, "arena-ara")}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>{running ? "Menjalankan..." : "Jalankan Eksperimen"}</span>
                </button>
              </div>
              <CodeCellEditor value={code} onChange={setCode} language="python" minHeight="260px" />
              <CellOutputRenderer outputs={outputs} />
            </div>
          </div>

          <div className="space-y-4 xl:col-span-4">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <div className="mb-2 flex items-center gap-2">
                <Award className="h-4 w-4 text-amber-600" />
                <h3 className="text-sm font-bold">Evaluasi & Papan Peringkat Pribadi</h3>
              </div>
              <input
                type="text"
                value={subLabel}
                onChange={(e) => setSubLabel(e.target.value)}
                placeholder="Nama eksperimen (misal: FE Rasio + Blend XGB/LGB)"
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs outline-none focus:border-[var(--accent)]"
              />
              <button
                type="button"
                onClick={() => void evaluateAraSubmission()}
                className="mt-2 w-full rounded-lg bg-amber-600 py-2 text-xs font-semibold text-white hover:bg-amber-700 cursor-pointer"
              >
                Nilai reports/submission_ara.csv ke Leaderboard
              </button>
              {subMsg && <p className="mt-2 text-xs font-medium text-[var(--accent)]">{subMsg}</p>}

              <div className="mt-4 space-y-2">
                {leaderboard.length === 0 ? (
                  <p className="text-xs text-[var(--text-secondary)]">Belum ada skor tercatat. Jalankan starter lalu klik Nilai Submission.</p>
                ) : (
                  leaderboard.map((e, i) => (
                    <div key={e.id} className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 text-xs">
                      <div className="flex items-center justify-between font-semibold">
                        <span>#{i + 1} {e.label}</span>
                        <span className="font-mono text-emerald-600 dark:text-emerald-400">AUC {e.roc_auc}</span>
                      </div>
                      <p className="mt-0.5 font-mono text-[11px] text-[var(--text-secondary)]">
                        PR AUC: {e.pr_auc} | F1: {e.f1} | LogLoss: {e.log_loss}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>

            <AiAssistantPanel
              title="AI Coach Kompetisi ARA"
              compact
              activeContext={{ page: "Simulasi ARA ITS 8.0", cell_code: code }}
              onInsertCode={(c) => setCode(c)}
            />
          </div>
        </div>
      )}

      {section === "cases" && (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          <div className="space-y-1.5 xl:col-span-3">
            {cases.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setActiveCase(c);
                  setCode(c.starter_code);
                  setOutputs([]);
                }}
                className={`block w-full rounded-xl border p-3 text-left text-xs transition cursor-pointer ${
                  activeCase.id === c.id
                    ? "border-[var(--accent)] bg-[var(--accent)]/10"
                    : "border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/50"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-[var(--accent)]">Kasus {String(c.number).padStart(2, "0")}</span>
                  <span className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[10px]">{c.level}</span>
                </div>
                <p className="mt-1 font-semibold text-[var(--text-primary)]">{c.title}</p>
                <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">{c.phase}</p>
              </button>
            ))}
          </div>

          <div className="space-y-4 xl:col-span-5">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <span className="font-mono text-xs font-semibold text-[var(--accent)]">{activeCase.phase} | {activeCase.dataset}</span>
              <h2 className="mt-1 text-lg font-bold">{activeCase.title}</h2>
              <p className="mt-1.5 text-sm text-[var(--text-secondary)]">{activeCase.business_context}</p>
              <p className="mt-2 rounded-lg bg-[var(--bg-subtle)] p-2.5 text-xs">
                <b>Target:</b> {activeCase.objective}
              </p>
              <div className="mt-3">
                <p className="text-xs font-semibold">Rubrik Penilaian:</p>
                <ul className="mt-1 space-y-1 text-xs text-[var(--text-secondary)]">
                  {activeCase.rubric.map((r, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-bold uppercase text-[var(--text-secondary)]">Workspace Solusi Python</span>
                <button
                  type="button"
                  disabled={running}
                  onClick={() => void runCode(code, `case-${activeCase.id}`)}
                  className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5" />
                  <span>{running ? "Menjalankan..." : "Jalankan & Verifikasi"}</span>
                </button>
              </div>
              <CodeCellEditor value={code} onChange={setCode} language="python" minHeight="220px" />
              <CellOutputRenderer outputs={outputs} />
            </div>
          </div>

          <div className="xl:col-span-4">
            <AiAssistantPanel
              title="AI Mentor Studi Kasus"
              compact
              activeContext={{ page: activeCase.title, dataset: activeCase.dataset, cell_code: code }}
              onInsertCode={(c) => setCode(c)}
            />
          </div>
        </div>
      )}

      {section === "interview" && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-2.5 lg:col-span-7">
            {interviewLines.map((q, idx) => (
              <div key={idx} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 text-sm">
                <p className="font-medium">{q}</p>
              </div>
            ))}
          </div>
          <div className="lg:col-span-5">
            <AiAssistantPanel
              title="Mock Interview Evaluator (OVHcloud AI)"
              activeContext={{ page: "Persiapan Interview Data Science (docs/14-interview-prep.md)" }}
              quickPrompts={[
                { label: "Mulai Mock Interview 15 Menit", prompt: "Ajukan satu pertanyaan wawancara Data Science kepada saya, tunggu jawaban saya, lalu beri nilai dan umpan balik STAR.", mode: "guide" },
                { label: "Latihan Live SQL Interview", prompt: "Berikan satu skenario pertanyaan live SQL tingkat menengah pada database e commerce dan nilai jawaban saya.", mode: "guide" },
              ]}
            />
          </div>
        </div>
      )}
    </div>
  );
}
