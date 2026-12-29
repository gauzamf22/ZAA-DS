"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen, Code2 } from "lucide-react";
import type { MeetingDetail, QuizQuestion } from "@/lib/content";
import { MarkdownViewer } from "./MarkdownViewer";
import { ChecklistPanel } from "./ChecklistPanel";
import { QuizWidget } from "./QuizWidget";
import { AiAssistantPanel } from "./AiAssistantPanel";

export function MeetingDetailClient({
  meeting,
  quiz,
  prevSlug,
  nextSlug,
}: {
  meeting: MeetingDetail;
  quiz: QuizQuestion[];
  prevSlug?: string;
  nextSlug?: string;
}) {
  const [aiTrigger, setAiTrigger] = useState<{ text: string; mode?: "guide" | "code" | "debug"; nonce: number } | null>(null);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link href="/kurikulum" className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline">
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Kembali ke Daftar 57 Pertemuan</span>
        </Link>
        <div className="flex gap-2 text-xs">
          {prevSlug && (
            <Link href={`/kurikulum/${prevSlug}`} className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5">
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Sebelumnya</span>
            </Link>
          )}
          {nextSlug && (
            <Link href={`/kurikulum/${nextSlug}`} className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent)] px-3 py-1.5 font-semibold text-white">
              <span>Berikutnya</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>

      {/* Quick Action Links ke Notebook & Bacaan */}
      {(meeting.notebooks.length > 0 || meeting.docs.length > 0) && (
        <div className="flex flex-wrap gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
          {meeting.notebooks.map((nb) => {
            const clean = nb.replace(/\.ipynb$/, "");
            const href = clean.startsWith("notebooks/") ? `/notebook/${clean}` : `/notebook/notebooks/${clean}`;
            return (
              <Link
                key={nb}
                href={href}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-white"
              >
                <Code2 className="h-3.5 w-3.5" />
                <span>Buka {nb.split("/").pop()}</span>
              </Link>
            );
          })}
          {meeting.docs.map((d) => {
            const clean = d.replace(/^docs\//, "").replace(/\.md$/, "");
            return (
              <Link
                key={d}
                href={`/docs/${clean}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-medium hover:border-[var(--accent)]"
              >
                <BookOpen className="h-3.5 w-3.5 text-[var(--accent)]" />
                <span>{d}</span>
              </Link>
            );
          })}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="space-y-6 xl:col-span-8">
          <article className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            <MarkdownViewer content={meeting.readmeMarkdown} />
          </article>

          <QuizWidget
            quizId={`meeting:${meeting.slug}`}
            title={`Kuis Pilihan Ganda Minggu ${String(meeting.number).padStart(2, "0")}: ${meeting.tema}`}
            questions={quiz}
            onAskAi={(prompt) => setAiTrigger({ text: prompt, mode: "guide", nonce: Date.now() })}
          />
        </div>

        <aside className="space-y-5 xl:col-span-4">
          <ChecklistPanel meetingSlug={meeting.slug} items={meeting.checklistItems} />
          <AiAssistantPanel
            title={`AI Tutor Minggu ${String(meeting.number).padStart(2, "0")}`}
            compact
            activeContext={{ page: `Pertemuan ${meeting.slug}: ${meeting.tema}`, dataset: meeting.readmeMarkdown.slice(0, 1800) }}
            externalPrompt={aiTrigger}
          />
        </aside>
      </div>
    </div>
  );
}
