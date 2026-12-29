"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Database, HelpCircle, Play, Sparkles, Table2, XCircle } from "lucide-react";
import type { SqlReferenceQuery } from "@/lib/content";
import { getBackendUrl, probeBackendHealth } from "@/lib/backend-client";
import { getBrowserSchema, runBrowserSql, type SqlResult } from "@/lib/sqljs-runner";
import { loadProgressHybrid, saveProgressHybrid } from "@/lib/storage";
import { CodeCellEditor } from "./CodeCellEditor";
import { CodeBlock } from "./CodeBlock";
import { AiAssistantPanel } from "./AiAssistantPanel";

export interface SqlChallenge {
  id: string;
  engine: "sqlite" | "duckdb";
  database: string;
  level: string;
  topic: string;
  title: string;
  prompt: string;
  hint1: string;
  hint2: string;
  starter_sql: string;
  solution_sql: string;
  order_sensitive: boolean;
}

interface SqlStudioProps {
  schemaSql: string;
  referenceQueries: SqlReferenceQuery[];
  challenges: SqlChallenge[];
}

export function SqlStudio({ schemaSql, referenceQueries, challenges }: SqlStudioProps) {
  const [tab, setTab] = useState<"practice" | "reference" | "schema">("practice");
  const [engine, setEngine] = useState<"sqlite" | "duckdb">("sqlite");
  const [database, setDatabase] = useState<string>("belajar.db");
  const [sqlCode, setSqlCode] = useState<string>(challenges[0]?.starter_sql || "SELECT * FROM titanic LIMIT 10;");
  const [activeChallengeId, setActiveChallengeId] = useState<string>(challenges[0]?.id || "");
  const [result, setResult] = useState<SqlResult | null>(null);
  const [gradeStatus, setGradeStatus] = useState<{ passed: boolean; feedback: string } | null>(null);
  const [passedIds, setPassedIds] = useState<Record<string, boolean>>({});
  const [showHint, setShowHint] = useState<number>(0);
  const [showSolution, setShowSolution] = useState(false);
  const [running, setRunning] = useState(false);
  const [hasFastApi, setHasFastApi] = useState(false);
  const [tables, setTables] = useState<Array<{ name: string; rows: number; columns: Array<{ name: string; type: string }> }>>([]);
  const [aiTrigger, setAiTrigger] = useState<{ text: string; mode?: "guide" | "code" | "debug"; nonce: number } | null>(null);

  const activeChallenge = challenges.find((c) => c.id === activeChallengeId);

  useEffect(() => {
    let active = true;
    (async () => {
      const h = await probeBackendHealth();
      if (!active) return;
      setHasFastApi(h.ok);
      const prog = await loadProgressHybrid();
      if (!active) return;
      const saved: Record<string, boolean> = {};
      for (const [k, v] of Object.entries(prog.sql || {})) {
        if ((v.data as { passed?: boolean })?.passed) saved[k] = true;
      }
      setPassedIds(saved);
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      if (hasFastApi) {
        try {
          const res = await fetch(`${getBackendUrl()}/api/sql/schema?engine=${engine}&database=${database}`);
          if (res.ok && active) {
            const data = await res.json();
            setTables(data.tables || []);
            return;
          }
        } catch {
          // fallback browser
        }
      }
      if (engine === "sqlite") {
        try {
          const s = await getBrowserSchema(database);
          if (active) setTables(s.tables);
        } catch {
          if (active) setTables([]);
        }
      } else if (active) {
        setTables([]);
      }
    })();
    return () => {
      active = false;
    };
  }, [engine, database, hasFastApi]);

  const executeQuery = async (customSql?: string) => {
    const q = customSql ?? sqlCode;
    setRunning(true);
    setGradeStatus(null);
    try {
      if (hasFastApi) {
        try {
          const res = await fetch(`${getBackendUrl()}/api/sql/execute`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ sql: q, engine, database }),
          });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          setResult(await res.json());
          return;
        } catch {
          setHasFastApi(false);
        }
      }
      if (engine === "sqlite") {
        setResult(await runBrowserSql(q, database));
      } else {
        setResult({
          ok: false,
          columns: [],
          rows: [],
          row_count: 0,
          elapsed_ms: 0,
          error: "DuckDB Big Data (1,74 juta baris Parquet) membutuhkan Backend Docker lokal menyala (docker compose up).",
        });
      }
    } catch (err) {
      setResult({ ok: false, columns: [], rows: [], row_count: 0, elapsed_ms: 0, error: String(err) });
    } finally {
      setRunning(false);
    }
  };

  const gradeCurrentChallenge = async () => {
    if (!activeChallenge) return;
    setRunning(true);
    try {
      if (hasFastApi) {
        try {
          const res = await fetch(`${getBackendUrl()}/api/sql/grade`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ challenge_id: activeChallenge.id, sql: sqlCode }),
          });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const data = await res.json();
          setGradeStatus({ passed: Boolean(data.passed), feedback: data.feedback });
          if (data.user_result) setResult(data.user_result);
          if (data.passed) {
            setPassedIds((prev) => ({ ...prev, [activeChallenge.id]: true }));
            await saveProgressHybrid("sql", activeChallenge.id, { passed: true });
          }
          return;
        } catch {
          setHasFastApi(false);
        }
      }
      if (activeChallenge.engine === "sqlite") {
        const uRes = await runBrowserSql(sqlCode, activeChallenge.database);
        const eRes = await runBrowserSql(activeChallenge.solution_sql, activeChallenge.database);
        setResult(uRes);
        const same =
          uRes.ok &&
          uRes.columns.length === eRes.columns.length &&
          uRes.row_count === eRes.row_count &&
          JSON.stringify(uRes.rows) === JSON.stringify(eRes.rows);
        setGradeStatus({
          passed: same,
          feedback: same
            ? `Lulus 100 persen di mode browser (${uRes.row_count} baris, ${uRes.elapsed_ms} ms).`
            : "Hasil belum persis sama dengan query rujukan. Periksa jumlah kolom, filter, dan urutan ORDER BY.",
        });
        if (same) {
          setPassedIds((prev) => ({ ...prev, [activeChallenge.id]: true }));
          await saveProgressHybrid("sql", activeChallenge.id, { passed: true });
        }
      } else {
        setGradeStatus({
          passed: false,
          feedback: "Auto Grader DuckDB Big Data (1,74 juta baris Parquet) memerlukan Backend Docker lokal menyala (docker compose up).",
        });
      }
    } finally {
      setRunning(false);
    }
  };

  const selectChallenge = (ch: SqlChallenge) => {
    setActiveChallengeId(ch.id);
    setEngine(ch.engine);
    setDatabase(ch.database);
    setSqlCode(ch.starter_sql);
    setGradeStatus(null);
    setShowHint(0);
    setShowSolution(false);
    setTab("practice");
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">SQL Studio Dual Engine (SQLite dan DuckDB Big Data)</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Latihan 20 query rujukan Q01 sampai Q20, 20 tantangan SQLite, dan 10 tantangan Big Data DuckDB atas 1,74 juta baris Parquet.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 font-mono font-semibold text-[var(--accent)]">
            Lulus: {Object.keys(passedIds).length} / {challenges.length}
          </span>
        </div>
      </div>

      {/* Mode Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[var(--border-subtle)] pb-2 text-sm">
        {(
          [
            ["practice", `Latihan & Auto Grader (${challenges.length})`],
            ["reference", `20 Query Rujukan Q01 sampai Q20`],
            ["schema", "Explorer Skema & Tabel"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`rounded-lg px-3.5 py-1.5 font-semibold cursor-pointer ${
              tab === id ? "bg-[var(--accent)] text-white" : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "schema" && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="space-y-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold">Daftar Tabel Aktif</h2>
              <div className="flex gap-1.5 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setEngine("sqlite");
                    setDatabase("belajar.db");
                  }}
                  className={`rounded px-2.5 py-1 cursor-pointer ${engine === "sqlite" && database === "belajar.db" ? "bg-[var(--accent)] text-white" : "bg-[var(--bg-subtle)]"}`}
                >
                  belajar.db
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEngine("sqlite");
                    setDatabase("kaggle_lab.db");
                  }}
                  className={`rounded px-2.5 py-1 cursor-pointer ${engine === "sqlite" && database === "kaggle_lab.db" ? "bg-[var(--accent)] text-white" : "bg-[var(--bg-subtle)]"}`}
                >
                  kaggle_lab.db
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEngine("duckdb");
                    setDatabase("bigdata");
                  }}
                  className={`rounded px-2.5 py-1 cursor-pointer ${engine === "duckdb" ? "bg-[var(--accent)] text-white" : "bg-[var(--bg-subtle)]"}`}
                >
                  DuckDB Parquet
                </button>
              </div>
            </div>
            <div className="space-y-2.5">
              {tables.map((t) => (
                <div key={t.name} className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-sm font-bold text-[var(--accent)]">{t.name}</span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-[var(--text-secondary)]">{t.rows.toLocaleString()} baris</span>
                      <button
                        type="button"
                        onClick={() => {
                          const q = `SELECT * FROM ${t.name} LIMIT 15;`;
                          setSqlCode(q);
                          setTab("practice");
                          void executeQuery(q);
                        }}
                        className="rounded bg-[var(--accent)] px-2 py-0.5 text-[11px] font-medium text-white cursor-pointer"
                      >
                        Preview
                      </button>
                    </div>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {t.columns.map((c) => (
                      <span key={c.name} className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[11px]">
                        {c.name} <span className="opacity-60">{c.type}</span>
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
            <h2 className="mb-2 text-base font-bold">Definisi Asli `sql/schema.sql`</h2>
            <CodeBlock code={schemaSql} language="sql" />
          </div>
        </div>
      )}

      {tab === "reference" && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {referenceQueries.map((q) => (
            <div key={q.code} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <div className="mb-2 flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold">
                  <span className="mr-1.5 rounded bg-[var(--accent)]/15 px-1.5 py-0.5 font-mono text-xs text-[var(--accent)]">
                    {q.code}
                  </span>
                  {q.title}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setEngine("sqlite");
                    setDatabase("belajar.db");
                    setSqlCode(q.sql);
                    setTab("practice");
                    void executeQuery(q.sql);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent)] px-2.5 py-1 text-xs font-semibold text-white cursor-pointer"
                >
                  <Play className="h-3 w-3" />
                  <span>Jalankan</span>
                </button>
              </div>
              <CodeBlock code={q.sql} language="sql" />
            </div>
          ))}
        </div>
      )}

      {tab === "practice" && (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          {/* Daftar 30 Tantangan */}
          <div className="xl:col-span-3">
            <div className="max-h-[760px] space-y-1.5 overflow-y-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5">
              {challenges.map((ch, idx) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => selectChallenge(ch)}
                  className={`flex w-full items-start justify-between gap-2 rounded-lg border p-2.5 text-left text-xs transition cursor-pointer ${
                    ch.id === activeChallengeId
                      ? "border-[var(--accent)] bg-[var(--accent)]/10"
                      : "border-transparent hover:bg-[var(--bg-subtle)]"
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono font-bold text-[var(--accent)]">{String(idx + 1).padStart(2, "0")}</span>
                      <span className="rounded bg-[var(--bg-subtle)] px-1 py-0.5 text-[10px] font-semibold">
                        {ch.engine === "duckdb" ? "DuckDB BigData" : ch.level}
                      </span>
                    </div>
                    <p className="mt-1 font-medium text-[var(--text-primary)]">{ch.title}</p>
                  </div>
                  {passedIds[ch.id] && <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />}
                </button>
              ))}
            </div>
          </div>

          {/* Editor SQL + Hasil */}
          <div className="space-y-4 xl:col-span-5">
            {activeChallenge && (
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded bg-[var(--accent)]/15 px-2 py-0.5 font-mono text-xs font-semibold text-[var(--accent)]">
                    {activeChallenge.topic} ({activeChallenge.engine.toUpperCase()})
                  </span>
                  <div className="flex gap-1.5 text-xs">
                    <button
                      type="button"
                      onClick={() => setShowHint((h) => Math.min(h + 1, 2))}
                      className="inline-flex items-center gap-1 rounded border border-[var(--border-subtle)] px-2 py-1 hover:bg-[var(--bg-subtle)] cursor-pointer"
                    >
                      <HelpCircle className="h-3.5 w-3.5" />
                      <span>Petunjuk ({showHint}/2)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowSolution((s) => !s)}
                      className="rounded border border-[var(--border-subtle)] px-2 py-1 hover:bg-[var(--bg-subtle)] cursor-pointer"
                    >
                      {showSolution ? "Sembunyikan Kunci" : "Lihat Kunci"}
                    </button>
                  </div>
                </div>
                <h2 className="mt-2 text-base font-bold">{activeChallenge.title}</h2>
                <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">{activeChallenge.prompt}</p>
                {showHint >= 1 && (
                  <p className="mt-2 rounded-lg bg-amber-500/10 p-2.5 text-xs text-amber-900 dark:text-amber-200">
                    <b>Petunjuk 1:</b> {activeChallenge.hint1}
                  </p>
                )}
                {showHint >= 2 && (
                  <p className="mt-1.5 rounded-lg bg-amber-500/10 p-2.5 text-xs text-amber-900 dark:text-amber-200">
                    <b>Petunjuk 2:</b> {activeChallenge.hint2}
                  </p>
                )}
                {showSolution && <CodeBlock code={activeChallenge.solution_sql} language="sql" onInsert={(c) => setSqlCode(c)} insertLabel="Pakai di Editor" />}
              </div>
            )}

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs">
                  <Database className="h-4 w-4 text-[var(--accent)]" />
                  <select
                    value={`${engine}:${database}`}
                    onChange={(e) => {
                      const [eng, db] = e.target.value.split(":");
                      setEngine(eng as "sqlite" | "duckdb");
                      setDatabase(db);
                    }}
                    className="rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1 font-mono"
                  >
                    <option value="sqlite:belajar.db">SQLite: belajar.db (8 Tabel)</option>
                    <option value="sqlite:kaggle_lab.db">SQLite: kaggle_lab.db (9 Tabel Kaggle)</option>
                    <option value="duckdb:bigdata">DuckDB OLAP: Parquet 1,74 Juta Baris</option>
                  </select>
                </div>
                <div className="flex gap-1.5 text-xs">
                  <button
                    type="button"
                    disabled={running}
                    onClick={() => void executeQuery()}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--accent)] px-3 py-1.5 font-semibold text-[var(--accent)] hover:bg-[var(--accent)]/10 cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5" />
                    <span>Jalankan</span>
                  </button>
                  {activeChallenge && (
                    <button
                      type="button"
                      disabled={running}
                      onClick={() => void gradeCurrentChallenge()}
                      className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent)] px-3 py-1.5 font-semibold text-white hover:opacity-90 cursor-pointer"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Uji Auto Grader</span>
                    </button>
                  )}
                </div>
              </div>

              <CodeCellEditor
                value={sqlCode}
                onChange={setSqlCode}
                language="sql"
                minHeight="145px"
                onRunShortcut={() => void executeQuery()}
              />

              {gradeStatus && (
                <div
                  className={`mt-3 flex items-start gap-2 rounded-lg border p-3 text-xs ${
                    gradeStatus.passed
                      ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200"
                      : "border-rose-500/40 bg-rose-500/10 text-rose-800 dark:text-rose-200"
                  }`}
                >
                  {gradeStatus.passed ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <XCircle className="h-4 w-4 shrink-0" />}
                  <p>{gradeStatus.feedback}</p>
                </div>
              )}

              {result && (
                <div className="mt-3">
                  {!result.ok ? (
                    <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 font-mono text-xs text-rose-700 dark:text-rose-300">
                      {result.error}
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
                        <span className="inline-flex items-center gap-1 font-mono">
                          <Table2 className="h-3.5 w-3.5" />
                          {result.row_count} baris | {result.elapsed_ms} ms ({result.engine})
                        </span>
                      </div>
                      <div className="df-output max-h-80 overflow-auto rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
                        <table>
                          <thead>
                            <tr>
                              {result.columns.map((c) => (
                                <th key={c}>{c}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {result.rows.map((r, ri) => (
                              <tr key={ri}>
                                {r.map((val, ci) => (
                                  <td key={ci}>{val === null ? "NULL" : String(val)}</td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* AI Guide & Query Writer */}
          <div className="xl:col-span-4">
            <AiAssistantPanel
              title="AI SQL Guide & Query Writer"
              compact
              activeContext={{
                page: "SQL Studio",
                dataset: `${engine}:${database}`,
                sql_query: sqlCode,
                cell_error: result && !result.ok ? result.error : activeChallenge?.prompt || "",
              }}
              externalPrompt={aiTrigger}
              onInsertCode={(code) => setSqlCode(code)}
              quickPrompts={[
                {
                  label: "Bimbing query ini",
                  prompt: `Bantu saya menyusun logika langkah demi langkah untuk tantangan SQL ini tanpa langsung membocorkan seluruh jawaban: ${activeChallenge?.prompt || ""}`,
                  mode: "guide",
                },
                {
                  label: "Optimalkan query SQL",
                  prompt: "Tinjau query SQL saya di editor dan jelaskan apakah ada cara optimasi atau penulisan lebih bersih.",
                  mode: "code",
                },
                {
                  label: "Jelaskan EXPLAIN ANALYZE",
                  prompt: "Bagaimana cara membaca output EXPLAIN ANALYZE di DuckDB untuk mendeteksi bottleneck query Big Data?",
                  mode: "guide",
                },
              ]}
            />
          </div>
        </div>
      )}
    </div>
  );
}
