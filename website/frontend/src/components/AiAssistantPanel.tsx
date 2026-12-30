"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Bot,
  Bug,
  Check,
  Code2,
  Compass,
  Copy,
  History,
  MessageSquare,
  Pencil,
  Plus,
  Search,
  Send,
  Trash2,
  User,
  X,
} from "lucide-react";
import { getBackendUrl, isBackendOnlineCached } from "@/lib/backend-client";
import { MarkdownViewer } from "./MarkdownViewer";

export interface AiCitation {
  chunk_id: string;
  title: string;
  source_type: string;
  url: string;
  score: number;
  excerpt: string;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  model?: string;
  citations?: AiCitation[];
  createdAt: string;
}

interface ChatSession {
  id: string;
  title: string;
  contextKey: string;
  mode: "guide" | "code" | "debug";
  model: string;
  messages: ChatMessage[];
  createdAt: number;
  updatedAt: number;
}

interface AiAssistantPanelProps {
  title?: string;
  activeContext?: Record<string, unknown>;
  externalPrompt?: { text: string; mode?: "guide" | "code" | "debug"; nonce: number } | null;
  onInsertCode?: (code: string, lang: string) => void;
  quickPrompts?: Array<{ label: string; prompt: string; mode: "guide" | "code" | "debug" }>;
  compact?: boolean;
  fullPage?: boolean;
}

const MODELS = [
  "auto",
  "Qwen2.5-VL-72B-Instruct",
  "Mistral-Small-3.2-24B-Instruct-2506",
  "Meta-Llama-3_3-70B-Instruct",
  "Qwen3.5-397B-A17B",
  "qwen3.6-35b-a3b",
  "qwen3-vl-30b-a3b",
  "nemotron3-nano-30b",
  "nemotron3-omni-30b",
  "Qwen3.5-9B",
  "gemma-4-26b-a4b",
  "Qwen3.6-27B",
  "Qwen3.8-27B",
  "gpt-oss-20b",
  "gpt-oss-120b",
  "DeepSeek-V4.1-Flash-1017",
];

const SESSIONS_STORAGE_KEY = "ds_ai_chat_sessions_v1";
const ACTIVE_SESSION_PREFIX = "ds_ai_active_session_";
const CLIENT_ID_STORAGE_KEY = "ds_chat_client_id_v1";

function getOrCreateClientId(): string {
  if (typeof window === "undefined") return "ssr";
  try {
    const existing = window.localStorage.getItem(CLIENT_ID_STORAGE_KEY);
    if (existing && existing.length >= 6) return existing;
    const fresh = `zaa_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(CLIENT_ID_STORAGE_KEY, fresh);
    return fresh;
  } catch {
    return "zaa_local";
  }
}

function mergeSessionsList(localList: ChatSession[], remoteList: ChatSession[]): ChatSession[] {
  const byId = new Map<string, ChatSession>();
  for (const s of [...remoteList, ...localList]) {
    if (!s || !s.id) continue;
    const prev = byId.get(s.id);
    if (!prev) {
      byId.set(s.id, s);
    } else {
      const prevLen = prev.messages?.length || 0;
      const curLen = s.messages?.length || 0;
      if (curLen > prevLen || (curLen === prevLen && (s.updatedAt || 0) >= (prev.updatedAt || 0))) {
        byId.set(s.id, s);
      }
    }
  }
  const all = Array.from(byId.values());
  // Prioritaskan sesi berisi pesan agar percakapan nyata tidak pernah terhapus oleh draft kosong
  const nonEmpty = all.filter((s) => (s.messages?.length || 0) > 0).sort((a, b) => b.updatedAt - a.updatedAt);
  const empty = all.filter((s) => (s.messages?.length || 0) === 0).sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 5);
  return [...nonEmpty.slice(0, 195), ...empty].sort((a, b) => b.updatedAt - a.updatedAt);
}

function makeId(): string {
  return `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

function nowClock(): string {
  return new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", hour12: false });
}

function formatSessionTime(ts: number): string {
  const d = new Date(ts);
  const now = new Date();
  const sameDay =
    d.getFullYear() === now.getFullYear() &&
    d.getMonth() === now.getMonth() &&
    d.getDate() === now.getDate();
  if (sameDay) {
    return d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", hour12: false });
  }
  return d.toLocaleDateString("id-ID", { day: "numeric", month: "short" });
}

/**
 * Buat judul session otomatis dari pesan pertama pengguna (ringkas, rapi, tanpa tanda hubung berlebih).
 */
function deriveSessionTitle(text: string): string {
  const cleaned = text
    .replace(/```[\s\S]*?```/g, " kode ")
    .replace(/[#*_`>\[\]\n\r]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!cleaned) return "Chat Baru";
  const capitalized = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  if (capitalized.length <= 44) return capitalized;
  const sliced = capitalized.slice(0, 44);
  const lastSpace = sliced.lastIndexOf(" ");
  return `${(lastSpace > 18 ? sliced.slice(0, lastSpace) : sliced).trim()}...`;
}

/**
 * Hilangkan rujukan duplikat (judul/URL sama) dan sembunyikan rujukan yang skornya tidak relevan.
 */
function dedupeRelevantCitations(citations?: AiCitation[]): AiCitation[] {
  if (!citations || citations.length === 0) return [];
  const seen = new Set<string>();
  const unique: AiCitation[] = [];
  for (const c of citations) {
    if (typeof c.score === "number" && c.score < 3.5) continue;
    const key = `${(c.url || "").trim().toLowerCase()}::${(c.title || "").trim().toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(c);
    if (unique.length >= 3) break;
  }
  return unique;
}

function loadAllSessions(): ChatSession[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(SESSIONS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveAllSessions(sessions: ChatSession[]): void {
  if (typeof window === "undefined") return;
  try {
    const merged = mergeSessionsList(sessions, []);
    window.localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(merged));
  } catch {
    // Jika kuota penuh, simpan 80 sesi berisi pesan terbaru agar riwayat inti tetap aman
    try {
      const trimmed = sessions.filter((s) => (s.messages?.length || 0) > 0).slice(0, 80);
      window.localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(trimmed));
    } catch {
      // abaikan
    }
  }
}

async function syncSessionsToBackend(sessions: ChatSession[]): Promise<void> {
  if (typeof window === "undefined" || !isBackendOnlineCached()) return;
  const nonEmpty = sessions.filter((s) => (s.messages?.length || 0) > 0);
  if (nonEmpty.length === 0) return;
  try {
    await fetch(`${getBackendUrl()}/api/progress/chat-sessions`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ client_id: getOrCreateClientId(), sessions: nonEmpty.slice(0, 200) }),
    });
  } catch {
    // fallback localStorage sudah menyimpan penuh
  }
}

async function deleteSessionFromBackend(sessionId: string): Promise<void> {
  if (typeof window === "undefined" || !isBackendOnlineCached()) return;
  try {
    await fetch(
      `${getBackendUrl()}/api/progress/chat-sessions/${encodeURIComponent(sessionId)}?client_id=${encodeURIComponent(getOrCreateClientId())}`,
      { method: "DELETE" }
    );
  } catch {
    // abaikan
  }
}

function createBlankSession(contextKey: string, defaultMode: "guide" | "code" | "debug" = "guide", defaultModel = MODELS[0]): ChatSession {
  const now = Date.now();
  return {
    id: makeId(),
    title: "Chat Baru",
    contextKey,
    mode: defaultMode,
    model: defaultModel,
    messages: [],
    createdAt: now,
    updatedAt: now,
  };
}

export function AiAssistantPanel({
  title = "AI Tutor OVHcloud",
  activeContext,
  externalPrompt,
  onInsertCode,
  quickPrompts,
  compact = false,
  fullPage = false,
}: AiAssistantPanelProps) {
  const contextKey = useMemo(() => {
    const p = activeContext?.page || activeContext?.notebook || "global";
    return String(p);
  }, [activeContext]);

  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string>("");
  const [hydrated, setHydrated] = useState(false);

  const [input, setInput] = useState("");
  const [mode, setMode] = useState<"guide" | "code" | "debug">("guide");
  const [model, setModel] = useState(MODELS[0]);
  const [loading, setLoading] = useState(false);

  const [historyOpen, setHistoryOpen] = useState(false);
  const [historySearch, setHistorySearch] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState("");
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);

  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Muat seluruh riwayat session dari localStorage + sinkronisasi dari SQLite backend (anti hilang!)
  useEffect(() => {
    const stored = loadAllSessions().sort((a, b) => b.updatedAt - a.updatedAt);
    const savedActive = window.localStorage.getItem(`${ACTIVE_SESSION_PREFIX}${contextKey}`);
    const match = stored.find((s) => s.id === savedActive) || stored.find((s) => s.contextKey === contextKey) || stored[0];

    if (match) {
      setSessions(stored);
      setActiveSessionId(match.id);
      setMode(match.mode || "guide");
      setModel(match.model || MODELS[0]);
    } else {
      const fresh = createBlankSession(contextKey);
      const nextList = [fresh, ...stored];
      setSessions(nextList);
      setActiveSessionId(fresh.id);
      saveAllSessions(nextList);
    }
    setHydrated(true);

    // Sinkronisasi tambahan dari backend SQLite (per client_id pribadi) agar aman lintas sesi
    const clientId = getOrCreateClientId();
    if (isBackendOnlineCached()) {
      void fetch(`${getBackendUrl()}/api/progress/chat-sessions?client_id=${encodeURIComponent(clientId)}`)
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data?.sessions && Array.isArray(data.sessions) && data.sessions.length > 0) {
            setSessions((prev) => {
              const merged = mergeSessionsList(prev, data.sessions);
              saveAllSessions(merged);
              return merged;
            });
          }
        })
        .catch(() => {
          // abaikan jika backend offline
        });
    }

    // Sinkronisasi real time lintas tab browser agar tab lain tidak saling menimpa
    const onStorage = (ev: StorageEvent) => {
      if (ev.key === SESSIONS_STORAGE_KEY && ev.newValue) {
        try {
          const incoming = JSON.parse(ev.newValue);
          if (Array.isArray(incoming)) {
            setSessions((prev) => mergeSessionsList(prev, incoming));
          }
        } catch {
          // abaikan
        }
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [contextKey]);

  const sessionsRef = useRef<ChatSession[]>([]);
  sessionsRef.current = sessions;

  // Simpan setiap perubahan session ke localStorage langsung + sinkronisasi halus ke SQLite backend
  useEffect(() => {
    if (!hydrated || sessions.length === 0) return;
    saveAllSessions(sessions);
    if (activeSessionId) {
      window.localStorage.setItem(`${ACTIVE_SESSION_PREFIX}${contextKey}`, activeSessionId);
    }
    const syncTimer = setTimeout(() => {
      void syncSessionsToBackend(sessions);
    }, 900);
    return () => clearTimeout(syncTimer);
  }, [sessions, activeSessionId, hydrated, contextKey]);

  // Pastikan sesi tersimpan sebelum tab ditutup atau direfresh
  useEffect(() => {
    const flushNow = () => {
      if (sessionsRef.current.length > 0) {
        saveAllSessions(sessionsRef.current);
      }
    };
    window.addEventListener("pagehide", flushNow);
    window.addEventListener("beforeunload", flushNow);
    return () => {
      window.removeEventListener("pagehide", flushNow);
      window.removeEventListener("beforeunload", flushNow);
    };
  }, []);

  const activeSession = useMemo(
    () => sessions.find((s) => s.id === activeSessionId) || sessions[0] || null,
    [sessions, activeSessionId]
  );

  const messages = activeSession?.messages || [];

  const filteredSessions = useMemo(() => {
    const q = historySearch.trim().toLowerCase();
    const sorted = [...sessions].sort((a, b) => b.updatedAt - a.updatedAt);
    if (!q) return sorted;
    return sorted.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.messages.some((m) => m.content.toLowerCase().includes(q))
    );
  }, [sessions, historySearch]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, loading, activeSessionId]);

  const startNewSession = () => {
    // Jika session aktif saat ini masih kosong, tetap pakai session itu
    if (activeSession && activeSession.messages.length === 0) {
      setHistoryOpen(false);
      textareaRef.current?.focus();
      return;
    }
    const fresh = createBlankSession(contextKey, mode, model);
    setSessions((prev) => [fresh, ...prev]);
    setActiveSessionId(fresh.id);
    setHistoryOpen(false);
    textareaRef.current?.focus();
  };

  const selectSession = (s: ChatSession) => {
    setActiveSessionId(s.id);
    setMode(s.mode || "guide");
    setModel(s.model || MODELS[0]);
    setHistoryOpen(false);
  };

  const deleteSession = (id: string) => {
    void deleteSessionFromBackend(id);
    setSessions((prev) => {
      const remaining = prev.filter((s) => s.id !== id);
      if (remaining.length === 0) {
        const fresh = createBlankSession(contextKey, mode, model);
        setActiveSessionId(fresh.id);
        return [fresh];
      }
      if (id === activeSessionId) {
        setActiveSessionId(remaining[0].id);
      }
      return remaining;
    });
  };

  const commitRename = (id: string) => {
    const clean = editingTitle.trim();
    if (clean) {
      setSessions((prev) => prev.map((s) => (s.id === id ? { ...s, title: clean } : s)));
    }
    setEditingId(null);
    setEditingTitle("");
  };

  const copyMessage = async (msgId: string, content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedMsgId(msgId);
      setTimeout(() => setCopiedMsgId(null), 1600);
    } catch {
      // abaikan
    }
  };

  const sendMessage = async (text: string, overrideMode?: "guide" | "code" | "debug") => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    const activeMode = overrideMode || mode;
    if (overrideMode) setMode(overrideMode);

    let targetId = activeSession?.id;
    let existingMessages = activeSession?.messages || [];

    if (!targetId) {
      const fresh = createBlankSession(contextKey, activeMode, model);
      targetId = fresh.id;
      existingMessages = [];
      setSessions((prev) => [fresh, ...prev]);
      setActiveSessionId(fresh.id);
    }

    const userMsg: ChatMessage = {
      id: makeId(),
      role: "user",
      content: trimmed,
      createdAt: nowClock(),
    };
    const assistantMsgId = makeId();
    const placeholderAssistant: ChatMessage = {
      id: assistantMsgId,
      role: "assistant",
      content: "",
      createdAt: nowClock(),
    };

    const nextHistory = [...existingMessages, userMsg];
    const autoTitle = existingMessages.length === 0 ? deriveSessionTitle(trimmed) : null;

    setSessions((prev) =>
      prev.map((s) =>
        s.id === targetId
          ? {
              ...s,
              title: autoTitle || (s.title === "Chat Baru" ? deriveSessionTitle(trimmed) : s.title),
              mode: activeMode,
              model,
              messages: [...nextHistory, placeholderAssistant],
              updatedAt: Date.now(),
            }
          : s
      )
    );

    setInput("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
    setLoading(true);

    const payload = {
      messages: nextHistory.map((m) => ({ role: m.role, content: m.content })),
      mode: activeMode,
      model,
      active_context: activeContext || {},
      top_k: 3,
    };

    const tryFetch = async (url: string) =>
      fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

    const updateAssistantMessage = (patch: Partial<ChatMessage>) => {
      setSessions((prev) =>
        prev.map((s) => {
          if (s.id !== targetId) return s;
          const updated = s.messages.map((m) => (m.id === assistantMsgId ? { ...m, ...patch } : m));
          return { ...s, messages: updated, updatedAt: Date.now() };
        })
      );
    };

    try {
      let resp: Response;
      // Jangan buang 2 sampai 4 detik mencoba localhost:8000 bila backend lokal sedang mati
      if (isBackendOnlineCached()) {
        try {
          resp = await tryFetch(`${getBackendUrl()}/api/ai/chat`);
          if (!resp.ok) throw new Error("backend unavailable");
        } catch {
          resp = await tryFetch("/api/ai/chat");
        }
      } else {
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
              accCitations = dedupeRelevantCitations(ev.citations || []);
            } else if (ev.type === "meta" && ev.model) {
              accModel = ev.model;
            } else if (ev.type === "token" && ev.content) {
              accText += ev.content;
            } else if (ev.type === "error") {
              accText += `\n\n**Catatan:** ${ev.message}`;
            }
            updateAssistantMessage({
              content: accText,
              model: accModel,
              citations: accCitations,
            });
          } catch {
            // abaikan potongan json tidak lengkap
          }
        }
      }
    } catch (err) {
      updateAssistantMessage({
        content: `Terjadi kendala saat menghubungi OVHcloud AI Endpoints: ${err instanceof Error ? err.message : String(err)}. Silakan coba kirim ulang beberapa detik lagi.`,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (externalPrompt && externalPrompt.text && hydrated) {
      void sendMessage(externalPrompt.text, externalPrompt.mode || "guide");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalPrompt?.nonce, hydrated]);

  const showSidebar = fullPage && !compact;

  const renderSessionList = () => (
    <div className="flex h-full flex-col bg-[var(--bg-surface)]">
      <div className="border-b border-[var(--border-subtle)] p-3">
        <button
          type="button"
          onClick={startNewSession}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:opacity-95 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Chat Baru</span>
        </button>
        <div className="relative mt-2.5">
          <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[var(--text-secondary)]" />
          <input
            type="text"
            value={historySearch}
            onChange={(e) => setHistorySearch(e.target.value)}
            placeholder="Cari riwayat chat..."
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-1.5 pl-8 pr-2.5 text-xs outline-none focus:border-[var(--accent)]"
          />
        </div>
      </div>

      <div className="flex-1 space-y-1 overflow-y-auto p-2">
        <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
          Riwayat Sesi ({filteredSessions.length})
        </p>
        {filteredSessions.length === 0 ? (
          <p className="px-2 py-4 text-center text-xs text-[var(--text-secondary)]">
            Belum ada riwayat cocok.
          </p>
        ) : (
          filteredSessions.map((s) => {
            const isActive = s.id === activeSession?.id;
            const isEditing = editingId === s.id;
            return (
              <div
                key={s.id}
                onClick={() => {
                  if (!isEditing) selectSession(s);
                }}
                className={`group flex items-start gap-2 rounded-xl px-2.5 py-2 text-left transition cursor-pointer ${
                  isActive
                    ? "bg-[var(--accent)]/12 text-[var(--accent)]"
                    : "hover:bg-[var(--bg-subtle)] text-[var(--text-primary)]"
                }`}
              >
                <MessageSquare className="mt-0.5 h-3.5 w-3.5 shrink-0 opacity-75" />
                <div className="min-w-0 flex-1">
                  {isEditing ? (
                    <input
                      autoFocus
                      type="text"
                      value={editingTitle}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) => setEditingTitle(e.target.value)}
                      onBlur={() => commitRename(s.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") commitRename(s.id);
                        if (e.key === "Escape") setEditingId(null);
                      }}
                      className="w-full rounded border border-[var(--accent)] bg-[var(--bg-canvas)] px-1.5 py-0.5 text-xs text-[var(--text-primary)] outline-none"
                    />
                  ) : (
                    <p className="truncate text-xs font-semibold">{s.title}</p>
                  )}
                  <p className="mt-0.5 text-[10px] text-[var(--text-secondary)]">
                    {s.messages.length} pesan · {formatSessionTime(s.updatedAt)}
                  </p>
                </div>
                {!isEditing && (
                  <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition group-hover:opacity-100">
                    <button
                      type="button"
                      title="Ubah nama sesi"
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingId(s.id);
                        setEditingTitle(s.title);
                      }}
                      className="rounded p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-canvas)] hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      <Pencil className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      title="Hapus sesi"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteSession(s.id);
                      }}
                      className="rounded p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-canvas)] hover:text-rose-500 cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );

  return (
    <div
      className={`relative flex overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-sm ${
        fullPage ? "h-[calc(100vh-8.5rem)] min-h-[560px]" : compact ? "h-[640px]" : "h-[76vh]"
      }`}
    >
      {/* Sidebar Riwayat Sesi (Desktop Full Page) */}
      {showSidebar && (
        <aside className="hidden w-72 shrink-0 border-r border-[var(--border-subtle)] md:block">
          {renderSessionList()}
        </aside>
      )}

      {/* Drawer Riwayat Sesi (Mobile & Mode Compact) */}
      {historyOpen && (
        <div className="absolute inset-0 z-30 flex">
          <div className="w-72 max-w-[85%] border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-xl">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-3 py-2.5">
              <span className="text-xs font-bold">Riwayat Sesi Chat</span>
              <button
                type="button"
                onClick={() => setHistoryOpen(false)}
                className="rounded p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="h-[calc(100%-41px)]">{renderSessionList()}</div>
          </div>
          <div className="flex-1 bg-black/35" onClick={() => setHistoryOpen(false)} />
        </div>
      )}

      {/* Area Utama Chatting */}
      <div className="flex min-w-0 flex-1 flex-col bg-[var(--bg-canvas)]/50">
        {/* Top Bar Ruang Chat */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setHistoryOpen(true)}
              title="Buka riwayat sesi chat"
              className={`rounded-lg border border-[var(--border-subtle)] p-1.5 text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer ${
                showSidebar ? "md:hidden" : ""
              }`}
            >
              <History className="h-4 w-4" />
            </button>
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--accent)]/15 text-[var(--accent)]">
              <Bot className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold leading-tight">
                {activeSession?.title && activeSession.title !== "Chat Baru" ? activeSession.title : title}
              </p>
              <p className="truncate text-[11px] text-[var(--text-secondary)]">
                OVHcloud AI Gratis · Riwayat tersimpan otomatis
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <select
              value={model}
              onChange={(e) => setModel(e.target.value)}
              title="Pilih model AI gratis OVHcloud"
              className="max-w-[165px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1 font-mono text-[11px] outline-none focus:border-[var(--accent)]"
            >
              {MODELS.map((m) => (
                <option key={m} value={m}>
                  {m === "auto" ? "Auto (17 Model Gratis)" : m}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={startNewSession}
              title="Mulai sesi chat baru"
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Baru</span>
            </button>
          </div>
        </div>

        {/* Gelembung Percakapan */}
        <div className="flex-1 space-y-4 overflow-y-auto px-3.5 py-4 sm:px-5">
          {messages.length === 0 ? (
            <div className="mx-auto flex max-w-xl flex-col items-center justify-center py-8 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent)]/12 text-[var(--accent)]">
                <Bot className="h-6 w-6" />
              </div>
              <h2 className="mt-3 text-base font-bold">Halo! Mau ngobrol atau belajar apa hari ini?</h2>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                Setiap percakapan otomatis tersimpan sebagai sesi terpisah dan dinamai dari pesan pertamamu. Kamu bisa tanya materi kurikulum, minta tulis kode Python/SQL, debug error, atau ngobrol santai.
              </p>
              <div className="mt-5 grid w-full grid-cols-1 gap-2 sm:grid-cols-2">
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
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5 text-left text-xs font-medium text-[var(--text-primary)] shadow-2xs transition hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer"
                  >
                    {qp.label}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((m) => {
              const isUser = m.role === "user";

              if (isUser) {
                return (
                  <div key={m.id} className="flex items-end justify-end gap-2">
                    <div className="min-w-0 max-w-[86%] sm:max-w-[75%]">
                      <div className="overflow-hidden rounded-2xl rounded-br-sm bg-[var(--accent)] px-4 py-2.5 text-sm text-white shadow-xs">
                        <p className="break-words whitespace-pre-wrap leading-relaxed">{m.content}</p>
                      </div>
                      <p className="mt-1 pr-1 text-right text-[10px] text-[var(--text-secondary)]">
                        Kamu · {m.createdAt}
                      </p>
                    </div>
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-white">
                      <User className="h-3.5 w-3.5" />
                    </div>
                  </div>
                );
              }

              return (
                <div key={m.id} className="flex items-start justify-start gap-2.5">
                  <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--accent)]/15 text-[var(--accent)]">
                    <Bot className="h-3.5 w-3.5" />
                  </div>
                  <div className="min-w-0 max-w-[88%] sm:max-w-[80%]">
                    <div className="overflow-hidden rounded-2xl rounded-tl-sm border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-sm shadow-2xs">
                      <div className="mb-1.5 flex items-center justify-between gap-2 text-[10px] text-[var(--text-secondary)]">
                        <span className="truncate rounded-full bg-[var(--bg-subtle)] px-2 py-0.5 font-mono">
                          {m.model || (model === "auto" ? "Auto" : model)}
                        </span>
                        {m.content && (
                          <button
                            type="button"
                            onClick={() => void copyMessage(m.id, m.content)}
                            className="inline-flex shrink-0 items-center gap-1 rounded px-1.5 py-0.5 hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)] cursor-pointer"
                          >
                            {copiedMsgId === m.id ? (
                              <>
                                <Check className="h-3 w-3 text-[var(--accent)]" />
                                <span>Disalin</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" />
                                <span>Salin</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>

                      {m.content ? (
                        <MarkdownViewer content={m.content} onInsertCode={onInsertCode} />
                      ) : (
                        <div className="flex items-center gap-1.5 py-1 text-xs text-[var(--text-secondary)]">
                          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[var(--accent)]" />
                          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[var(--accent)] [animation-delay:120ms]" />
                          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[var(--accent)] [animation-delay:240ms]" />
                          <span className="ml-1">Mengetik jawaban...</span>
                        </div>
                      )}
                    </div>
                    <p className="mt-1 pl-1 text-[10px] text-[var(--text-secondary)]">
                      AI Tutor · {m.createdAt}
                    </p>
                  </div>
                </div>
              );
            })
          )}
          <div ref={bottomRef} />
        </div>

        {/* Kolom Input Chatting di Bawah */}
        <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5">
          <div className="mb-2 flex flex-wrap items-center gap-1.5">
            {(
              [
                ["guide", "Guide", Compass],
                ["code", "Tulis Kode", Code2],
                ["debug", "Debug Error", Bug],
              ] as const
            ).map(([id, label, Icon]) => (
              <button
                key={id}
                type="button"
                onClick={() => setMode(id)}
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                  mode === id
                    ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                    : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                <Icon className="h-3 w-3" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage(input);
            }}
            className="flex items-end gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 focus-within:border-[var(--accent)]"
          >
            <textarea
              ref={textareaRef}
              rows={1}
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                e.target.style.height = "auto";
                e.target.style.height = `${Math.min(e.target.scrollHeight, 140)}px`;
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  void sendMessage(input);
                }
              }}
              placeholder={
                mode === "code"
                  ? "Ketik kode Python atau SQL yang ingin dibuat... (Enter kirim)"
                  : mode === "debug"
                    ? "Tempel pesan error di sini... (Enter kirim)"
                    : "Ketik pesan atau pertanyaanmu di sini... (Enter kirim, Shift+Enter baris baru)"
              }
              className="max-h-36 flex-1 resize-none bg-transparent py-1 text-sm leading-relaxed outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              title="Kirim pesan"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)] text-white transition hover:opacity-90 disabled:opacity-40 cursor-pointer"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
