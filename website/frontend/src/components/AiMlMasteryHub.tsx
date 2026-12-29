"use client";

import { useState } from "react";
import Link from "next/link";
import { BookOpen, ExternalLink, Layers } from "lucide-react";
import type { QuizQuestion } from "@/lib/content";
import { MarkdownViewer } from "./MarkdownViewer";
import { QuizWidget } from "./QuizWidget";
import { AiAssistantPanel } from "./AiAssistantPanel";

export interface MasteryPhase {
  id: string;
  number: number;
  level: string;
  duration: string;
  title: string;
  summary: string;
  formula_latex?: string;
  topics: string[];
  deliverable: string;
  repos: string[];
  notebook: string;
  quiz: QuizQuestion[];
}

export function AiMlMasteryHub({
  title,
  subtitle,
  roadmapMermaid,
  phases,
}: {
  title: string;
  subtitle: string;
  roadmapMermaid: string;
  phases: MasteryPhase[];
}) {
  const [active, setActive] = useState<MasteryPhase>(phases[0]);
  const [aiTrigger, setAiTrigger] = useState<{ text: string; mode?: "guide" | "code" | "debug"; nonce: number } | null>(null);

  const nbHref = `/notebook/${active.notebook.replace(/\.ipynb$/, "")}`;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="text-sm text-[var(--text-secondary)]">{subtitle}</p>
      </div>

      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
        <MarkdownViewer content={`\`\`\`mermaid\n${roadmapMermaid}\n\`\`\``} />
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="space-y-2 xl:col-span-3">
          {phases.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setActive(p)}
              className={`block w-full rounded-xl border p-3 text-left text-xs cursor-pointer ${
                active.id === p.id
                  ? "border-[var(--accent)] bg-[var(--accent)]/10"
                  : "border-[var(--border-subtle)] bg-[var(--bg-surface)]"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-[var(--accent)]">Fase {p.number}</span>
                <span className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[10px]">{p.level}</span>
              </div>
              <p className="mt-1 text-sm font-bold">{p.title}</p>
              <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">{p.duration}</p>
            </button>
          ))}
        </div>

        <div className="space-y-5 xl:col-span-5">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 rounded bg-[var(--accent)]/12 px-2 py-0.5 font-mono text-xs font-semibold text-[var(--accent)]">
                <Layers className="h-3.5 w-3.5" />
                Fase {active.number} | {active.level}
              </span>
              <Link href={nbHref} className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-white">
                <BookOpen className="h-3.5 w-3.5" />
                <span>Buka Notebook Praktik</span>
              </Link>
            </div>
            <h2 className="text-xl font-bold">{active.title}</h2>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">{active.summary}</p>

            {active.formula_latex && (
              <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5">
                <p className="mb-1.5 text-xs font-bold uppercase text-[var(--accent)]">Rumus Inti Matematis</p>
                <MarkdownViewer content={active.formula_latex} />
              </div>
            )}

            <div>
              <p className="mb-1.5 text-xs font-bold uppercase text-[var(--text-secondary)]">Materi Inti & Arsitektur (Step by Step)</p>
              <ul className="list-disc space-y-1.5 pl-5 text-sm">
                {active.topics.map((t, i) => (
                  <li key={i}>{t}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-lg bg-[var(--bg-canvas)] p-3 text-xs">
              <b>Deliverable Fase:</b> {active.deliverable}
            </div>

            <div>
              <p className="mb-2 text-xs font-bold uppercase text-[var(--text-secondary)]">Repositori GitHub Rujukan Utama</p>
              <div className="flex flex-wrap gap-2">
                {active.repos.map((slug) => (
                  <a
                    key={slug}
                    href={`https://github.com/${slug}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 font-mono text-xs text-[var(--accent)] hover:border-[var(--accent)]"
                  >
                    <span>{slug}</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          <QuizWidget
            quizId={`mastery:${active.id}`}
            title={`Kuis Evaluasi Fase ${active.number}: ${active.title}`}
            questions={active.quiz}
            onAskAi={(prompt) => setAiTrigger({ text: prompt, mode: "guide", nonce: Date.now() })}
          />
        </div>

        <div className="xl:col-span-4">
          <AiAssistantPanel
            title="AI Mentor AI & ML Full Maxing"
            compact
            activeContext={{ page: `AI/ML Mastery Fase ${active.number}: ${active.title}` }}
            externalPrompt={aiTrigger}
          />
        </div>
      </div>
    </div>
  );
}
