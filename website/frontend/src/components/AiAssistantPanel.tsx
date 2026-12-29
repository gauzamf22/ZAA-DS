"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bot, Bug, Code2, Compass, Send, Trash2 } from "lucide-react";
import { getBackendUrl } from "@/lib/backend-client";
import { MarkdownViewer } from "./MarkdownViewer";

export interface AiCitation {
  chunk_id: string;
  title: string;
  source_type: string;
  url: string;
  score: number;
  excerpt: string;
}

interface ChatItem {
  role: "user" | "assistant";
  content: string;
  model?: string;
  citations?: AiCitation[];
}

interface AiAssistantPanelProps {
  title?: string;
  activeContext?: Record<string, unknown>;
  externalPrompt?: { text: string; mode?: "guide" | "code" | "debug"; nonce: number } | null;
  onInsertCode?: (code: string, lang: string) => void;
  quickPrompts?: Array<{ label: string; prompt: string; mode: "guide" | "code" | "debug" }>;
  compact?: boolean;
}

const MODELS = [
  "Meta-Llama-3_3-70B-Instruct",
  "Qwen3.6-27B",
  "Mistral-Small-3.2-24B-Instruct-2506",
  "gemma-4-26b-a4b",
  "Qwen3.5-9B",
  "DeepSeek-V4.1-Flash-1017",
];

export function AiAssistantPanel({
  title = "AI Tutor OVHcloud (Gratis)",
  activeContext,
  externalPrompt,
  onInsertCode,
  quickPrompts,
  compact = false,
}: AiAssistantPanelProps) {
  const [messages, setMessages] = useState<ChatItem[]>([]);
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<"guide" | "code" | "debug">("guide");
  const [model, setModel] = useState(MODELS[0]);
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async (text: string, overrideMode?: "guide" | "code" | "debug") => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    const activeMode = overrideMode || mode;
    if (overrideMode) setMode(overrideMode);

    const nextHistory: ChatItem[] = [...messages, { role: "user", content: trimmed }];
    setMessages([...nextHistory, { role: "assistant", content: "" }]);
    setInput("");
    setLoading(true);

    const payload = {
      messages: nextHistory.map((m) => ({ role: m.role, content: m.content })),
      mode: activeMode,
      model,
      active_context: activeContext || {},
      top_k: 6,
    };

    const tryFetch = async (url: string) =>
      fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

    try {
      // Coba backend FastAPI lokal lebih dulu untuk RAG penuh 100%, fallback ke rute Next.js saat di Vercel
      let resp: Response;
      try {
        resp = await tryFetch(`${getBackendUrl()}/api/ai/chat`);
        if (!resp.ok) throw new Error("backend unavailable");
      } catch {
        resp = await tryFetch("/api/ai/chat");
      }

      if (!resp.ok || !resp.body) {
        throw new Error(`Permintaan AI gagal dengan status ${resp.status}`);
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buf = "";
      let accText = "";
      let accModel = model;
      let accCitations: AiCitation[] = [];

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        const lines = buf.split("\n");
        buf = lines.pop() || "";
        for (const line of lines) {
          const clean = line.trim();
          if (!clean.startsWith("data:")) continue;
          const raw = clean.slice(5).trim();
          if (!raw) continue;
          try {
            const ev = JSON.parse(raw);
            if (ev.type === "citations") {
              accCitations = ev.citations || [];
            } else if (ev.type === "meta" && ev.model) {
              accModel = ev.model;
            } else if (ev.type === "token" && ev.content) {
              accText += ev.content;
            } else if (ev.type === "error") {
              accText += `\n\n**Catatan:** ${ev.message}`;
            }
            setMessages((prev) => {
              const copy = [...prev];
              copy[copy.length - 1] = {
                role: "assistant",
                content: accText,
                model: accModel,
                citations: accCitations,
              };
              return copy;
            });
          } catch {
            // abaikan potongan json tidak lengkap
          }
        }
      }
    } catch (err) {
      setMessages((prev) => {
        const copy = [...prev];
        copy[copy.length - 1] = {
          role: "assistant",
          content: `Terjadi kendala saat menghubungi OVHcloud AI Endpoints: ${err instanceof Error ? err.message : String(err)}. Silakan coba lagi beberapa detik lagi.`,
        };
        return copy;
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (externalPrompt && externalPrompt.text) {
      void sendMessage(externalPrompt.text, externalPrompt.mode || "guide");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalPrompt?.nonce]);

  return (
    <div className={`flex flex-col rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] ${compact ? "h-[640px]" : "h-[74vh]"}`}>
      <div className="border-b border-[var(--border-subtle)] p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Bot className="h-4 w-4 text-[var(--accent)]" />
            <span className="text-sm font-bold">{title}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <select
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className="max-w-[175px] rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1 text-[11px] font-mono outline-none"
            >
              {MODELS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
            {messages.length > 0 && (
              <button
                type="button"
                onClick={() => setMessages([])}
                title="Bersihkan percakapan"
                className="rounded-md border border-[var(--border-subtle)] p-1 text-[var(--text-secondary)] hover:text-rose-500 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        <div className="mt-2.5 grid grid-cols-3 gap-1.5 text-xs">
          {(
            [
              ["guide", "Mode Guide", Compass],
              ["code", "Tulis Kode", Code2],
              ["debug", "Debug Error", Bug],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setMode(id)}
              className={`inline-flex items-center justify-center gap-1 rounded-lg border px-2 py-1.5 font-medium transition cursor-pointer ${
                mode === id
                  ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                  : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-3 text-sm">
        {messages.length === 0 && (
          <div className="space-y-3 rounded-lg border border-dashed border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 text-xs text-[var(--text-secondary)]">
            <p className="font-semibold text-[var(--text-primary)]">
              Tanya apa saja berbasis 100 persen materi repositori ini.
            </p>
            <p>
              Pilih <b>Mode Guide</b> untuk bimbingan bertahap, <b>Tulis Kode</b> agar AI menulis kode siap sisip ke editor, atau <b>Debug Error</b> untuk membedah pesan kesalahan.
            </p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {(
                quickPrompts || [
                  { label: "Jelaskan alur materi ini", prompt: "Jelaskan alur konsep utama yang sedang saya buka dalam empat lapis.", mode: "guide" as const },
                  { label: "Buatkan kode latihan", prompt: "Buatkan contoh kode Python siap dijalankan untuk mempraktikkan topik ini.", mode: "code" as const },
                  { label: "Kesalahan umum pemula", prompt: "Apa 3 kesalahan umum pemula di topik ini dan bagaimana cara menghindarinya?", mode: "guide" as const },
                ]
              ).map((qp, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => void sendMessage(qp.prompt, qp.mode)}
                  className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-left text-[11px] font-medium text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer"
                >
                  {qp.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`rounded-xl p-3 ${
              m.role === "user"
                ? "ml-6 bg-[var(--accent)] text-white"
                : "mr-2 border border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
            }`}
          >
            {m.role === "user" ? (
              <p className="whitespace-pre-wrap text-sm">{m.content}</p>
            ) : (
              <div>
                {m.model && (
                  <div className="mb-1.5 flex items-center justify-between text-[11px] font-mono text-[var(--text-secondary)]">
                    <span>OVHcloud: {m.model}</span>
                  </div>
                )}
                {m.content ? (
                  <MarkdownViewer content={m.content} onInsertCode={onInsertCode} />
                ) : (
                  <span className="text-xs text-[var(--text-secondary)]">Menyusun jawaban dari Knowledge Base lokal...</span>
                )}
                {m.citations && m.citations.length > 0 && (
                  <div className="mt-3 border-t border-[var(--border-subtle)] pt-2">
                    <p className="mb-1 text-[11px] font-semibold text-[var(--text-secondary)]">Rujukan Lokal:</p>
                    <div className="flex flex-wrap gap-1">
                      {m.citations.slice(0, 4).map((c) => (
                        <Link
                          key={c.chunk_id}
                          href={c.url}
                          className="rounded bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] text-[var(--accent)] hover:underline"
                        >
                          {c.title}
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void sendMessage(input);
        }}
        className="border-t border-[var(--border-subtle)] p-2.5"
      >
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              mode === "code"
                ? "Minta AI menulis kode Python atau SQL..."
                : mode === "debug"
                  ? "Tempel pesan error atau tanya penyebab bug..."
                  : "Tanya konsep, rumus, atau langkah latihan..."
            }
            className="flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent)] px-3.5 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-40 cursor-pointer"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
