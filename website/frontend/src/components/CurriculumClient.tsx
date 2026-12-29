"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Code2, Flame } from "lucide-react";
import type { MeetingSummary, MonthItem } from "@/lib/content";
import { MarkdownViewer } from "./MarkdownViewer";

export function CurriculumClient({
  months,
  meetings,
}: {
  months: MonthItem[];
  meetings: MeetingSummary[];
}) {
  const [mode, setMode] = useState<"all" | "ara">("all");
  const [selectedMonth, setSelectedMonth] = useState<number>(0);

  const visibleMeetings = meetings.filter((m) => {
    const okMode = mode === "all" || m.isAraMode;
    const okMonth = selectedMonth === 0 || m.month === selectedMonth;
    return okMode && okMonth;
  });

  const activeMonthDoc = months.find((m) => m.number === selectedMonth);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Kurikulum 1 Tahun (15 Bulan, 57 Pertemuan)</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Urutan 100 persen identik dengan repositori belajar data science lengkap beserta checklist mingguan dan 5 soal kuis per pertemuan.
          </p>
        </div>
        <div className="flex gap-2 text-xs">
          <button
            type="button"
            onClick={() => setMode("all")}
            className={`rounded-lg border px-3 py-1.5 font-semibold cursor-pointer ${
              mode === "all" ? "border-[var(--accent)] bg-[var(--accent)] text-white" : "border-[var(--border-subtle)] bg-[var(--bg-surface)]"
            }`}
          >
            Mode All In (57 Minggu)
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("ara");
              setSelectedMonth(0);
            }}
            className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 font-semibold cursor-pointer ${
              mode === "ara" ? "border-amber-600 bg-amber-600 text-white" : "border-[var(--border-subtle)] bg-[var(--bg-surface)]"
            }`}
          >
            <Flame className="h-3.5 w-3.5" />
            <span>Mode Lomba ARA</span>
          </button>
        </div>
      </div>

      {/* Filter Bulan 1 sampai 15 */}
      <div className="flex flex-wrap gap-1.5 text-xs">
        <button
          type="button"
          onClick={() => setSelectedMonth(0)}
          className={`rounded-full border px-3 py-1 font-semibold cursor-pointer ${
            selectedMonth === 0 ? "border-[var(--accent)] bg-[var(--accent)] text-white" : "border-[var(--border-subtle)] bg-[var(--bg-surface)]"
          }`}
        >
          Semua Bulan
        </button>
        {months.map((m) => (
          <button
            key={m.number}
            type="button"
            onClick={() => {
              setSelectedMonth(m.number);
              setMode("all");
            }}
            className={`rounded-full border px-3 py-1 font-semibold cursor-pointer ${
              selectedMonth === m.number ? "border-[var(--accent)] bg-[var(--accent)] text-white" : "border-[var(--border-subtle)] bg-[var(--bg-surface)]"
            }`}
          >
            Bulan {m.number}
          </button>
        ))}
      </div>

      {activeMonthDoc && (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <MarkdownViewer content={activeMonthDoc.markdown} />
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {visibleMeetings.map((m) => (
          <Link
            key={m.slug}
            href={`/kurikulum/${m.slug}`}
            className="group flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 transition hover:border-[var(--accent)]"
          >
            <div>
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono font-bold text-[var(--accent)]">
                  Minggu {String(m.number).padStart(2, "0")} | Bulan {m.month}
                </span>
                {m.isAraMode && (
                  <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                    Sprint ARA
                  </span>
                )}
              </div>
              <h3 className="mt-1.5 text-base font-bold group-hover:text-[var(--accent)]">{m.tema}</h3>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">Deliverable: {m.deliverable}</p>
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-2.5 text-[11px] text-[var(--text-secondary)]">
              <span className="inline-flex items-center gap-1 font-mono">
                <Code2 className="h-3.5 w-3.5" />
                {m.notebooks.length > 0 ? `${m.notebooks.length} notebook` : "Proyek & Review"}
              </span>
              <span className="inline-flex items-center gap-1 font-semibold text-[var(--accent)]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>5 Soal Kuis</span>
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
