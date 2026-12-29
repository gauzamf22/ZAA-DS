"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, RotateCcw, Sparkles, XCircle } from "lucide-react";
import type { QuizQuestion } from "@/lib/content";
import { loadProgressHybrid, saveProgressHybrid } from "@/lib/storage";

interface QuizWidgetProps {
  quizId: string;
  title: string;
  questions: QuizQuestion[];
  onAskAi?: (prompt: string) => void;
}

export function QuizWidget({ quizId, title, questions, onAskAi }: QuizWidgetProps) {
  const [selected, setSelected] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [bestScore, setBestScore] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    loadProgressHybrid().then((prog) => {
      if (!active) return;
      const saved = prog?.quiz?.[quizId]?.data as { bestScore?: number } | undefined;
      if (typeof saved?.bestScore === "number") setBestScore(saved.bestScore);
    });
    return () => {
      active = false;
    };
  }, [quizId]);

  if (!questions || questions.length === 0) {
    return null;
  }

  const score = questions.reduce((acc, q) => acc + (selected[q.id] === q.correctIndex ? 1 : 0), 0);
  const allAnswered = questions.every((q) => typeof selected[q.id] === "number");

  const handleSubmit = async () => {
    setSubmitted(true);
    const nextBest = bestScore === null ? score : Math.max(bestScore, score);
    setBestScore(nextBest);
    await saveProgressHybrid("quiz", quizId, {
      lastScore: score,
      bestScore: nextBest,
      total: questions.length,
      passed: score >= Math.ceil(questions.length * 0.8),
    });
  };

  const handleReset = () => {
    setSelected({});
    setSubmitted(false);
  };

  return (
    <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
        <div>
          <h3 className="text-base font-bold text-[var(--text-primary)]">{title}</h3>
          <p className="text-xs text-[var(--text-secondary)]">
            {questions.length} soal pilihan ganda berbasis materi asli
            {bestScore !== null ? ` | Skor terbaik: ${bestScore}/${questions.length}` : ""}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {onAskAi && (
            <button
              type="button"
              onClick={() =>
                onAskAi(
                  `Buatkan 3 soal pilihan ganda tambahan beserta pembahasan singkat untuk melatih pemahaman pada topik: ${title}.`
                )
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" />
              <span>Soal Ekstra AI</span>
            </button>
          )}
          {submitted && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium hover:bg-[var(--bg-subtle)] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Ulangi</span>
            </button>
          )}
        </div>
      </div>

      <div className="space-y-5">
        {questions.map((q, qIdx) => {
          const picked = selected[q.id];
          const isCorrect = picked === q.correctIndex;
          return (
            <div key={q.id} className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
              <p className="mb-3 text-sm font-semibold leading-relaxed text-[var(--text-primary)]">
                {qIdx + 1}. {q.question}
              </p>
              <div className="space-y-2">
                {q.options.map((opt, oIdx) => {
                  const isPicked = picked === oIdx;
                  const isRightOpt = q.correctIndex === oIdx;
                  let cls =
                    "border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent)]";
                  if (submitted) {
                    if (isRightOpt) cls = "border-emerald-500 bg-emerald-500/10 text-[var(--text-primary)]";
                    else if (isPicked && !isRightOpt) cls = "border-rose-500 bg-rose-500/10 text-[var(--text-primary)]";
                  } else if (isPicked) {
                    cls = "border-[var(--accent)] bg-[var(--accent)]/10";
                  }
                  return (
                    <button
                      key={oIdx}
                      type="button"
                      disabled={submitted}
                      onClick={() => setSelected((prev) => ({ ...prev, [q.id]: oIdx }))}
                      className={`flex w-full items-start gap-2.5 rounded-lg border px-3 py-2 text-left text-sm transition cursor-pointer disabled:cursor-default ${cls}`}
                    >
                      <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-current text-xs font-semibold">
                        {String.fromCharCode(65 + oIdx)}
                      </span>
                      <span className="leading-relaxed">{opt}</span>
                    </button>
                  );
                })}
              </div>
              {submitted && (
                <div
                  className={`mt-3 flex items-start gap-2 rounded-lg p-3 text-xs leading-relaxed ${
                    isCorrect ? "bg-emerald-500/10 text-emerald-800 dark:text-emerald-200" : "bg-amber-500/10 text-amber-900 dark:text-amber-200"
                  }`}
                >
                  {isCorrect ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <XCircle className="mt-0.5 h-4 w-4 shrink-0" />}
                  <div>
                    <p className="font-semibold">{isCorrect ? "Jawaban tepat." : "Belum tepat."}</p>
                    <p className="mt-0.5">{q.explanation}</p>
                    <p className="mt-1 font-mono text-[11px] opacity-80">Rujukan: {q.reference}</p>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        {submitted ? (
          <div className="text-sm font-semibold">
            Skor Anda:{" "}
            <span className={score >= 4 ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"}>
              {score} / {questions.length} ({Math.round((score / questions.length) * 100)}%)
            </span>
          </div>
        ) : (
          <p className="text-xs text-[var(--text-secondary)]">
            Terjawab {Object.keys(selected).length} dari {questions.length} soal
          </p>
        )}
        {!submitted && (
          <button
            type="button"
            disabled={!allAnswered}
            onClick={handleSubmit}
            className="rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-40 cursor-pointer"
          >
            Periksa Jawaban
          </button>
        )}
      </div>
    </section>
  );
}
