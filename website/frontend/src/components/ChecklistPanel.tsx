"use client";

import { useEffect, useState } from "react";
import { CheckSquare, Save, Square } from "lucide-react";
import { loadProgressHybrid, saveProgressHybrid } from "@/lib/storage";

interface ChecklistPanelProps {
  meetingSlug: string;
  items: string[];
}

export function ChecklistPanel({ meetingSlug, items }: ChecklistPanelProps) {
  const [checked, setChecked] = useState<Record<number, boolean>>({});
  const [reflection, setReflection] = useState("");
  const [savedMsg, setSavedMsg] = useState("");

  useEffect(() => {
    let active = true;
    loadProgressHybrid().then((prog) => {
      if (!active) return;
      const saved = prog?.checklist?.[meetingSlug]?.data as { checked?: Record<number, boolean>; reflection?: string } | undefined;
      if (saved?.checked) setChecked(saved.checked);
      if (typeof saved?.reflection === "string") setReflection(saved.reflection);
    });
    return () => {
      active = false;
    };
  }, [meetingSlug]);

  const toggle = async (idx: number) => {
    const next = { ...checked, [idx]: !checked[idx] };
    setChecked(next);
    await saveProgressHybrid("checklist", meetingSlug, { checked: next, reflection });
  };

  const handleSaveReflection = async () => {
    await saveProgressHybrid("checklist", meetingSlug, { checked, reflection });
    setSavedMsg("Catatan tersimpan.");
    setTimeout(() => setSavedMsg(""), 2000);
  };

  const doneCount = items.filter((_, i) => checked[i]).length;

  return (
    <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-base font-bold">Checklist Mingguan</h3>
        <span className="rounded-full bg-[var(--bg-subtle)] px-2.5 py-0.5 font-mono text-xs font-semibold text-[var(--accent)]">
          {doneCount}/{items.length} selesai
        </span>
      </div>
      <div className="space-y-2">
        {items.map((text, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => toggle(idx)}
            className="flex w-full items-start gap-2.5 rounded-lg border border-transparent px-2 py-1.5 text-left text-sm hover:border-[var(--border-subtle)] hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            {checked[idx] ? (
              <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
            ) : (
              <Square className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-secondary)]" />
            )}
            <span className={checked[idx] ? "line-through text-[var(--text-secondary)]" : ""}>{text}</span>
          </button>
        ))}
      </div>

      <div className="mt-4 border-t border-[var(--border-subtle)] pt-4">
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
          Refleksi dan Catatan Error Minggu Ini
        </label>
        <textarea
          value={reflection}
          onChange={(e) => setReflection(e.target.value)}
          rows={4}
          placeholder="Tulis konsep paling jelas, error yang ditemui, dan rencana latihan minggu depan..."
          className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2.5 text-sm outline-none focus:border-[var(--accent)]"
        />
        <div className="mt-2 flex items-center justify-between">
          <span className="text-xs text-emerald-600 dark:text-emerald-400">{savedMsg}</span>
          <button
            type="button"
            onClick={handleSaveReflection}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90 cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" />
            <span>Simpan Refleksi</span>
          </button>
        </div>
      </div>
    </div>
  );
}
