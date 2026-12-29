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

  const answeredCount = Object.keys(selected).length;
  const score = questions.reduce((acc, q) => acc + (selected[q.id] === q.correctIndex ? 1 : 0), 0);
  const allAnswered = answeredCount === questions.length;

  const handlePickOption = async (qId: string, optionIdx: number) => {
    if (typeof selected[qId] === "number") return;
    const nextSelected = { ...selected, [qId]: optionIdx };
    setSelected(nextSelected);

    const nextAnswered = Object.keys(nextSelected).length;
    if (nextAnswered === questions.length) {
      const nextScore = questions.reduce((acc, q) => acc + (nextSelected[q.id] === q.correctIndex ? 1 : 0), 0);
      const nextBest = bestScore === null ? nextScore : Math.max(bestScore, nextScore);
      setBestScore(nextBest);
      await saveProgressHybrid("quiz", quizId, {
        lastScore: nextScore,
        bestScore: nextBest,
        total: questions.length,
        passed: nextScore >= Math.ceil(questions.length * 0.8),
      });
    }
  };

  const handleReset = () => {
    setSelected({});
  };

  return (
    <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
        <div>
          <h3 className="text-base font-bold text-[var(--text-primary)]">{title}</h3>
          <p className="text-xs text-[var(--text-secondary)]">
            {questions.length} soal pilihan ganda (klik jawaban untuk lihat benar/salah dan pembahasan langsung)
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
          {answeredCount > 0 && (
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
          const isAnswered = typeof picked === "number";
          const isCorrect = isAnswered && picked === q.correctIndex;
          const correctLetter = String.fromCharCode(65 + q.correctIndex);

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
                  let badgeCls = "border-current";

                  if (isAnswered) {
                    if (isRightOpt) {
                      cls = "border-green-600 bg-green-600/15 text-[var(--text-primary)] font-medium";
                      badgeCls = "border-green-600 bg-green-600 text-white";
                    } else if (isPicked && !isRightOpt) {
                      cls = "border-red-600 bg-red-600/15 text-[var(--text-primary)] font-medium";
                      badgeCls = "border-red-600 bg-red-600 text-white";
                    } else {
                      cls = "border-[var(--border-subtle)] bg-[var(--bg-surface)] opacity-60";
                    }
                  }

                  return (
                    <button
                      key={oIdx}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => void handlePickOption(q.id, oIdx)}
                      className={`flex w-full items-start justify-between gap-2.5 rounded-lg border px-3 py-2.5 text-left text-sm transition cursor-pointer disabled:cursor-default ${cls}`}
                    >
                      <div className="flex min-w-0 items-start gap-2.5">
                        <span
                          className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${badgeCls}`}
                        >
                          {String.fromCharCode(65 + oIdx)}
                        </span>
                        <span className="break-words leading-relaxed">{opt}</span>
                      </div>
                      {isAnswered && isRightOpt && (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-600 dark:text-green-400" />
                      )}
                      {isAnswered && isPicked && !isRightOpt && (
                        <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
                      )}
                    </button>
                  );
                })}
              </div>

              {isAnswered && (
                <div
                  className={`mt-3 flex items-start gap-2.5 rounded-lg border p-3 text-xs leading-relaxed ${
                    isCorrect
                      ? "border-green-600/40 bg-green-600/12 text-green-900 dark:text-green-200"
                      : "border-red-600/40 bg-red-600/12 text-red-900 dark:text-red-200"
                  }`}
                >
                  {isCorrect ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-600 dark:text-green-400" />
                  ) : (
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400" />
                  )}
                  <div className="min-w-0">
                    <p className="font-bold">
                      {isCorrect
                        ? "Benar! Jawaban kamu tepat."
                        : `Salah. Jawaban benar adalah opsi ${correctLetter}.`}
                    </p>
                    <p className="mt-1 text-[var(--text-primary)]">{q.explanation}</p>
                    <p className="mt-1 font-mono text-[11px] opacity-80">Sumber materi: {q.reference}</p>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-3">
        <div className="text-sm font-semibold">
          Skor Saat Ini:{" "}
          <span
            className={
              answeredCount === 0
                ? "text-[var(--text-secondary)]"
                : score >= Math.ceil(questions.length * 0.8)
                  ? "text-green-600 dark:text-green-400"
                  : "text-red-600 dark:text-red-400"
            }
          >
            {score} / {questions.length}
            {allAnswered ? ` (${Math.round((score / questions.length) * 100)}%)` : ""}
          </span>
        </div>
        <p className="text-xs text-[var(--text-secondary)]">
          {allAnswered
            ? "Semua soal selesai dijawab dan skor otomatis tersimpan."
            : `Terjawab ${answeredCount} dari ${questions.length} soal`}
        </p>
      </div>
    </section>
  );
}
