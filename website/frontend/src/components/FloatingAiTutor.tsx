"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bot, Maximize2, MessageSquare, Sparkles, X } from "lucide-react";
import { AiAssistantPanel } from "./AiAssistantPanel";

export const OPEN_FLOATING_AI_EVENT = "zaads-open-floating-ai";

export interface FloatingAiPromptPayload {
  text: string;
  mode?: "guide" | "code" | "debug";
}

export function openFloatingAiWithPrompt(payload: FloatingAiPromptPayload): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<FloatingAiPromptPayload>(OPEN_FLOATING_AI_EVENT, { detail: payload }));
}

function describePathContext(pathname: string): { label: string; topic: string } {
  if (pathname.startsWith("/workspace")) {
    return { label: "Workspace Pribadi", topic: "Workspace Pribadi, Notebook .ipynb, & Skrip Python" };
  }
  if (pathname.startsWith("/kurikulum")) {
    return { label: "Kurikulum 57 Minggu", topic: `Kurikulum Data Science (${pathname})` };
  }
  if (pathname.startsWith("/notebook")) {
    return { label: "Notebook Lab", topic: `Praktik Notebook Interaktif (${pathname})` };
  }
  if (pathname.startsWith("/sql")) {
    return { label: "SQL Studio", topic: "SQL Studio SQLite & DuckDB Big Data" };
  }
  if (pathname.startsWith("/algoritma")) {
    return { label: "Algoritma & Rumus", topic: "Ensiklopedia Algoritma ML/DL & Rumus Statistika KaTeX" };
  }
  if (pathname.startsWith("/kasus")) {
    return { label: "Kompetisi & Kasus", topic: "Lomba Data Science, Evaluasi CSV, & Studi Kasus" };
  }
  if (pathname.startsWith("/bigdata")) {
    return { label: "Big Data & GPU", topic: "Parquet, Polars, DuckDB OLAP, & GPU RTX" };
  }
  if (pathname.startsWith("/mlops")) {
    return { label: "MLOps & HF Spaces", topic: "FastAPI, Docker, ONNX, Drift PSI, & Deployment" };
  }
  if (pathname.startsWith("/ai-ml-mastery")) {
    return { label: "CV, DL & AI Maxing", topic: "Pengolahan Citra Digital, Computer Vision, PyTorch, RAG, & LoRA" };
  }
  if (pathname.startsWith("/docs")) {
    return { label: "Dokumentasi & Buku", topic: `Dokumentasi & Handbook ZAA'DS (${pathname})` };
  }
  if (pathname.startsWith("/datasets")) {
    return { label: "Dataset Hub", topic: "Katalog 21 Dataset Nyata & Profil Kolom" };
  }
  return { label: "ZAA'DS Workbench", topic: `Belajar Data Science & AI (${pathname})` };
}

export function FloatingAiTutor() {
  const pathname = usePathname() || "/workspace";
  const [open, setOpen] = useState(false);
  const [externalPrompt, setExternalPrompt] = useState<{
    text: string;
    mode?: "guide" | "code" | "debug";
    nonce: number;
  } | null>(null);

  useEffect(() => {
    const onOpenReq = (ev: Event) => {
      const detail = (ev as CustomEvent<FloatingAiPromptPayload>).detail;
      setOpen(true);
      if (detail?.text) {
        setExternalPrompt({ text: detail.text, mode: detail.mode || "guide", nonce: Date.now() });
      }
    };
    window.addEventListener(OPEN_FLOATING_AI_EVENT, onOpenReq);
    return () => window.removeEventListener(OPEN_FLOATING_AI_EVENT, onOpenReq);
  }, []);

  // Jangan tampilkan tombol hijau melayang di /ai-tutor maupun /workspace (halaman lain tetap aktif)
  const hideFloatingButton = pathname.startsWith("/ai-tutor") || pathname.startsWith("/workspace");
  if (hideFloatingButton && !open) return null;

  const ctx = describePathContext(pathname);

  return (
    <>
      {/* Jendela Live Chat Melayang Lega & Nyaman Dibaca (Tetap Aktif Lintas Halaman) */}
      {open && (
        <div
          role="dialog"
          aria-label="Live Chat AI Tutor ZAA'DS"
          className="zaa-pop fixed bottom-20 right-3 z-40 flex h-[min(640px,calc(100vh-6rem))] w-[min(480px,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-2xl border border-[var(--accent)]/40 bg-[var(--bg-surface)] shadow-2xl sm:right-5"
        >
          {/* Header Compact Floating Chat */}
          <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--accent)] px-4 py-2.5 text-white">
            <div className="flex min-w-0 items-center gap-2">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/15">
                <Bot className="h-4 w-4" />
              </div>
              <div className="min-w-0 leading-tight">
                <p className="truncate text-xs font-bold">AI Tutor Live · ZAA&apos;DS</p>
                <p className="truncate text-[10px] text-white/80">Konteks aktif: {ctx.label}</p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <Link
                href="/ai-tutor"
                onClick={() => setOpen(false)}
                title="Buka di halaman penuh (/ai-tutor)"
                className="rounded-md p-1.5 text-white/85 transition hover:bg-white/15 hover:text-white"
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </Link>
              <button
                type="button"
                onClick={() => setOpen(false)}
                title="Tutup chat"
                className="rounded-md p-1.5 text-white/85 transition hover:bg-white/15 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Isi Live Chat AI */}
          <div className="min-h-0 flex-1 overflow-hidden p-2.5">
            <AiAssistantPanel
              title="AI Tutor"
              compact
              activeContext={{ page: pathname, topic: ctx.topic }}
              externalPrompt={externalPrompt}
              quickPrompts={[
                {
                  label: "Jelaskan halaman ini",
                  prompt: `Jelaskan konsep inti pada materi ${ctx.label} secara sederhana dengan contoh.`,
                  mode: "guide",
                },
                {
                  label: "Contoh kode cepat",
                  prompt: `Berikan contoh kode Python singkat dan rapi terkait ${ctx.label}.`,
                  mode: "code",
                },
                {
                  label: "Bantu debug error",
                  prompt: "Saya menemui error di kode saya. Bantu cek penyebab dan solusinya.",
                  mode: "debug",
                },
              ]}
            />
          </div>
        </div>
      )}

      {/* Tombol Logo Chat Melayang di Pojok Kanan Bawah (Disembunyikan di /workspace dan /ai-tutor) */}
      {!hideFloatingButton && (
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Tutup AI Tutor Live Chat" : "Buka AI Tutor Live Chat"}
        title={open ? "Tutup Live Chat AI" : "Tanya AI Tutor (Aktif di semua halaman)"}
        className="zaa-sheen-btn fixed bottom-4 right-4 z-40 inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-4 py-3 text-xs font-bold text-white shadow-xl ring-2 ring-[var(--bg-surface)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-2xl sm:bottom-5 sm:right-5 cursor-pointer"
      >
        <span className="relative flex h-5 w-5 items-center justify-center">
          {open ? (
            <X className="h-4 w-4" />
          ) : (
            <>
              <MessageSquare className="h-4 w-4" />
              <span className="absolute -right-1 -top-1 flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-300 opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-200" />
              </span>
            </>
          )}
        </span>
        <span className="hidden sm:inline">{open ? "Tutup Chat" : "Tanya AI"}</span>
        {!open && <Sparkles className="hidden h-3.5 w-3.5 text-emerald-200 sm:inline" />}
      </button>
      )}
    </>
  );
}
