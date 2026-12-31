"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { Award, Bell, Check, Flame, Sparkles, Trophy, X } from "lucide-react";
import { getAuthToken } from "@/lib/auth-client";
import { getBackendUrl, probeBackendHealth } from "@/lib/backend-client";

interface StreakState {
  count: number;
  best: number;
  lastDate: string;
  history: string[]; // YYYY-MM-DD
  celebratedMilestones: number[];
}

interface SiteAnnouncement {
  id: number;
  title: string;
  message: string;
  badge_label: string;
  cta_href: string;
  created_at: string;
}

const STREAK_BADGES = [
  { days: 1, title: "Pemula Api", desc: "Mulai menyalakan kebiasaan belajar hari pertama." },
  { days: 7, title: "Konsisten 7 Hari", desc: "Satu minggu penuh disiplin praktik Data Science." },
  { days: 14, title: "Tekun 14 Hari", desc: "Dua pekan tanpa putus, ritme belajar mulai terbentuk." },
  { days: 30, title: "Master 30 Hari", desc: "Sebulan konsisten menyelesaikan materi dan latihan." },
  { days: 50, title: "Legenda Api 50 Streak", desc: "Pencapaian 50 hari belajar berturut turut tanpa putus." },
  { days: 100, title: "Grandmaster 100 Hari", desc: "Dedikasi penuh menuju level Data Scientist profesional." },
];

const BUILTIN_UPDATES: SiteAnnouncement[] = [
  {
    id: -101,
    title: "Kompetisi Live Auto Scoring & Big Scale 1,5 Juta Baris",
    message: "Unduh dataset Parquet ZSTD atau kompetisi Admin lalu unggah submission.csv untuk langsung dihitung skornya otomatis.",
    badge_label: "Fitur Baru",
    cta_href: "/kasus",
    created_at: "2026-12-31T00:00:00Z",
  },
  {
    id: -102,
    title: "Workspace Kini Mendukung Tab Autocomplete & Linter",
    message: "Ketik Python atau SQL di Workspace dan tekan Tab untuk melengkapi kode, lengkap dengan penanda error merah & kuning.",
    badge_label: "Workspace",
    cta_href: "/workspace",
    created_at: "2026-12-30T12:00:00Z",
  },
  {
    id: -103,
    title: "SQL Studio: DDL/DML Sandbox, Migrasi MySQL & Graph",
    message: "Latih CREATE/INSERT/UPDATE, pelajari padanan sintaks MySQL ke SQLite, audit Functional Dependency 1NF sampai BCNF, dan SQL Graph.",
    badge_label: "SQL Studio",
    cta_href: "/sql",
    created_at: "2026-12-30T08:00:00Z",
  },
];

function todayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function diffDays(prevIso: string, currIso: string): number {
  const a = new Date(`${prevIso}T00:00:00Z`).getTime();
  const b = new Date(`${currIso}T00:00:00Z`).getTime();
  return Math.round((b - a) / 86400000);
}

/** Maskot geometris sederhana ZAA'DS berbentuk burung hantu minimalis + api streak */
function ZaaSimpleMascot({ milestone }: { milestone: number }) {
  const isFiftyPlus = milestone >= 50;
  return (
    <div className="relative mx-auto flex h-28 w-28 items-center justify-center">
      <div
        className={`absolute inset-2 rounded-full blur-md ${
          isFiftyPlus ? "bg-amber-400/35" : "bg-[var(--accent)]/25"
        }`}
      />
      <svg
        viewBox="0 0 120 120"
        className="zaa-mascot-bounce relative h-24 w-24 drop-shadow-sm"
        aria-label="Maskot ZAA'DS"
      >
        {isFiftyPlus && (
          <path
            d="M60 6 C68 18 75 24 72 34 C69 40 64 41 60 39 C56 41 51 40 48 34 C45 24 52 18 60 6 Z"
            fill="#f97316"
          />
        )}
        {isFiftyPlus && (
          <path
            d="M60 15 C64 22 67 26 65 32 C63 35 61 35 60 34 C59 35 57 35 55 32 C53 26 56 22 60 15 Z"
            fill="#fde047"
          />
        )}
        <polygon points="32,42 42,24 50,38" fill="#2f7d57" />
        <polygon points="88,42 78,24 70,38" fill="#2f7d57" />
        <rect x="24" y="34" width="72" height="68" rx="34" fill="#2f7d57" />
        <ellipse cx="60" cy="78" rx="22" ry="18" fill="#e6f2ec" />
        <circle cx="46" cy="56" r="11" fill="#ffffff" />
        <circle cx="74" cy="56" r="11" fill="#ffffff" />
        <circle cx="48" cy="56" r="5" fill="#18181b" />
        <circle cx="76" cy="56" r="5" fill="#18181b" />
        <circle cx="50" cy="54" r="1.8" fill="#ffffff" />
        <circle cx="78" cy="54" r="1.8" fill="#ffffff" />
        <polygon points="54,64 66,64 60,72" fill="#f59e0b" />
        <ellipse cx="22" cy="68" rx="7" ry="13" transform="rotate(-18 22 68)" fill="#1f5c42" />
        <ellipse cx="98" cy="68" rx="7" ry="13" transform="rotate(18 98 68)" fill="#1f5c42" />
        <rect x="44" y="99" width="10" height="5" rx="2.5" fill="#f59e0b" />
        <rect x="66" y="99" width="10" height="5" rx="2.5" fill="#f59e0b" />
      </svg>
    </div>
  );
}

interface EngagementBarProps {
  userId?: string;
  isAdmin?: boolean;
  onAccent?: boolean;
}

export function EngagementBar({ userId, isAdmin = false, onAccent = false }: EngagementBarProps) {
  const streakKey = `zaads_streak_v1_${userId || "guest"}`;
  const readKey = `zaads_read_notif_v1_${userId || "guest"}`;

  const [mounted, setMounted] = useState(false);
  const [streak, setStreak] = useState<StreakState>({
    count: 1,
    best: 1,
    lastDate: todayKey(),
    history: [todayKey()],
    celebratedMilestones: [],
  });
  const [openMenu, setOpenMenu] = useState<"none" | "streak" | "notif">("none");
  const [celebrationDays, setCelebrationDays] = useState<number | null>(null);
  const [announcements, setAnnouncements] = useState<SiteAnnouncement[]>(BUILTIN_UPDATES);
  const [readIds, setReadIds] = useState<number[]>([]);
  const [topStreaks, setTopStreaks] = useState<Array<{ display_name: string; streak_count: number; best_streak: number }>>([]);
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Inisialisasi & update Daily Fire Streak otomatis saat user masuk
  useEffect(() => {
    if (typeof window === "undefined") return;
    const today = todayKey();
    let state: StreakState;
    try {
      const raw = window.localStorage.getItem(streakKey);
      if (raw) {
        const parsed = JSON.parse(raw) as StreakState;
        const gap = parsed.lastDate ? diffDays(parsed.lastDate, today) : 1;
        if (gap === 0) {
          state = parsed;
        } else if (gap === 1) {
          const nextCount = (parsed.count || 0) + 1;
          state = {
            count: nextCount,
            best: Math.max(parsed.best || 1, nextCount),
            lastDate: today,
            history: Array.from(new Set([...(parsed.history || []), today])).slice(-14),
            celebratedMilestones: parsed.celebratedMilestones || [],
          };
        } else {
          state = {
            count: 1,
            best: Math.max(parsed.best || 1, 1),
            lastDate: today,
            history: Array.from(new Set([...(parsed.history || []), today])).slice(-14),
            celebratedMilestones: parsed.celebratedMilestones || [],
          };
        }
      } else {
        state = {
          count: 1,
          best: 1,
          lastDate: today,
          history: [today],
          celebratedMilestones: [],
        };
      }
    } catch {
      state = {
        count: 1,
        best: 1,
        lastDate: today,
        history: [today],
        celebratedMilestones: [],
      };
    }

    const hit = STREAK_BADGES.find(
      (b) => b.days === state.count && !state.celebratedMilestones.includes(b.days)
    );
    if (hit && hit.days >= 7) {
      state.celebratedMilestones = [...state.celebratedMilestones, hit.days];
      setCelebrationDays(hit.days);
    }

    window.localStorage.setItem(streakKey, JSON.stringify(state));
    setStreak(state);

    // Sinkronkan streak ke backend agar muncul di Peringkat Pengguna global
    const tok = getAuthToken();
    if (tok) {
      void probeBackendHealth(2000).then((h) => {
        if (!h.ok) return;
        fetch(`${getBackendUrl()}/api/competitions/streak-sync`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${tok}` },
          body: JSON.stringify({ streak_count: state.count, best_streak: state.best }),
        }).catch(() => {});
      });
    }

    try {
      const savedRead = window.localStorage.getItem(readKey);
      if (savedRead) setReadIds(JSON.parse(savedRead) as number[]);
    } catch {
      // abaikan
    }
  }, [streakKey, readKey]);

  const fetchLiveAnnouncements = useCallback(async () => {
    try {
      const h = await probeBackendHealth(2200);
      if (!h.ok) return;
      const res = await fetch(`${getBackendUrl()}/api/competitions/announcements`, {
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = await res.json();
      const serverItems: SiteAnnouncement[] = Array.isArray(data.announcements)
        ? data.announcements
        : [];
      setAnnouncements([...serverItems, ...BUILTIN_UPDATES]);
    } catch {
      // tetap pakai built-in updates bila offline
    }
  }, []);

  const fetchLiveRanking = useCallback(async () => {
    try {
      const h = await probeBackendHealth(2000);
      if (!h.ok) return;
      const res = await fetch(`${getBackendUrl()}/api/competitions/global-ranking`, { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.streak_ranking)) {
        setTopStreaks(data.streak_ranking.slice(0, 5));
      }
    } catch {
      // abaikan
    }
  }, []);

  useEffect(() => {
    void fetchLiveAnnouncements();
    void fetchLiveRanking();
    const iv = setInterval(() => void fetchLiveAnnouncements(), 60000);
    return () => clearInterval(iv);
  }, [fetchLiveAnnouncements, fetchLiveRanking]);

  // Tutup popover saat klik di luar atau tekan Escape
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        setOpenMenu("none");
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenMenu("none");
        setCelebrationDays(null);
      }
    };
    document.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  const unreadCount = announcements.filter((a) => !readIds.includes(a.id)).length;

  const markAllRead = () => {
    const allIds = announcements.map((a) => a.id);
    setReadIds(allIds);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(readKey, JSON.stringify(allIds));
    }
  };

  const markOneRead = (id: number) => {
    if (readIds.includes(id)) return;
    const next = [...readIds, id];
    setReadIds(next);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(readKey, JSON.stringify(next));
    }
  };

  // 7 hari terakhir untuk strip api harian
  const last7Days = Array.from({ length: 7 }, (_, idx) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - idx));
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const label = d.toLocaleDateString("id-ID", { weekday: "narrow" });
    return { iso, label, active: streak.history.includes(iso) };
  });

  const activeCelebrationBadge =
    celebrationDays !== null
      ? STREAK_BADGES.find((b) => b.days === celebrationDays) || STREAK_BADGES[4]
      : null;

  // Render popover & modal melalui Portal langsung ke document.body agar tidak pernah terjebak di dalam header backdrop-blur
  const streakPopover =
    mounted && openMenu === "streak"
      ? createPortal(
          <div className="fixed inset-0 z-[90]" onClick={() => setOpenMenu("none")}>
            <div
              className="zaa-pop fixed inset-x-3 top-16 mx-auto max-h-[calc(100dvh-5rem)] w-auto max-w-sm overflow-y-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-2xl sm:left-auto sm:right-4 sm:mx-0 sm:w-80"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-orange-600 dark:text-orange-400">
                    Streak Belajar
                  </p>
                  <div className="mt-0.5 flex items-baseline gap-1.5">
                    <span className="font-mono text-2xl font-extrabold text-orange-600 dark:text-orange-400">
                      {streak.count}
                    </span>
                    <span className="text-xs font-semibold text-[var(--text-secondary)]">
                      Hari Berturut-turut
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="rounded-full bg-emerald-500/12 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                    Aktif Hari Ini
                  </span>
                  <button
                    type="button"
                    onClick={() => setOpenMenu("none")}
                    className="rounded-md p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] sm:hidden cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-7 gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-2">
                {last7Days.map((day) => (
                  <div key={day.iso} className="flex flex-col items-center gap-1">
                    <span className="text-[10px] font-semibold text-[var(--text-secondary)]">{day.label}</span>
                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-full ${
                        day.active
                          ? "bg-orange-500/20 text-orange-500"
                          : "bg-[var(--bg-subtle)] text-[var(--text-secondary)]/40"
                      }`}
                    >
                      <Flame className={`h-3.5 w-3.5 ${day.active ? "fill-orange-500" : ""}`} />
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-3">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-[11px] font-bold text-[var(--text-primary)]">Lencana Pencapaian</span>
                  <span className="font-mono text-[10px] text-[var(--text-secondary)]">
                    Terbaik: {streak.best} Hari
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {STREAK_BADGES.map((b) => {
                    const unlocked = streak.best >= b.days;
                    const canOpen = unlocked || isAdmin;
                    return (
                      <button
                        key={b.days}
                        type="button"
                        disabled={!canOpen}
                        onClick={() => {
                          if (!canOpen) return;
                          setOpenMenu("none");
                          setCelebrationDays(b.days);
                        }}
                        className={`flex items-center gap-2 rounded-lg border p-2 text-left transition ${
                          unlocked
                            ? "border-orange-500/40 bg-orange-500/8 hover:border-orange-500 cursor-pointer"
                            : isAdmin
                            ? "border-[var(--border-subtle)] bg-[var(--bg-canvas)] opacity-75 hover:opacity-100 cursor-pointer"
                            : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] opacity-60 cursor-default"
                        }`}
                      >
                        <Award
                          className={`h-4 w-4 shrink-0 ${
                            unlocked ? "text-orange-500" : "text-[var(--text-secondary)]"
                          }`}
                        />
                        <div className="min-w-0">
                          <p className="truncate text-[11px] font-bold">{b.title}</p>
                          <p className="font-mono text-[9px] text-[var(--text-secondary)]">
                            {b.days} Hari · {unlocked ? "Terbuka" : "Terkunci"}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {topStreaks.length > 0 && (
                <div className="mt-3 border-t border-[var(--border-subtle)] pt-3">
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--text-primary)]">
                      <Trophy className="h-3.5 w-3.5 text-amber-500" />
                      Peringkat Streak Pengguna
                    </span>
                    <Link
                      href="/kasus"
                      onClick={() => setOpenMenu("none")}
                      className="text-[10px] font-semibold text-[var(--accent)] hover:underline"
                    >
                      Lihat Semua →
                    </Link>
                  </div>
                  <div className="space-y-1">
                    {topStreaks.slice(0, 4).map((u, idx) => (
                      <div
                        key={`${u.display_name}-${idx}`}
                        className="flex items-center justify-between rounded-md bg-[var(--bg-canvas)] px-2.5 py-1.5 text-[11px]"
                      >
                        <span className="truncate font-medium">
                          <span className="mr-1.5 font-mono font-bold text-[var(--accent)]">#{idx + 1}</span>
                          {u.display_name}
                        </span>
                        <span className="shrink-0 font-mono font-bold text-orange-600 dark:text-orange-400">
                          {u.streak_count} hr
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {isAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenu("none");
                    setCelebrationDays(50);
                  }}
                  className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-orange-500 px-3 py-2 text-xs font-bold text-white transition hover:bg-orange-600 cursor-pointer"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Simulasi 50 Streak (Admin)</span>
                </button>
              )}
            </div>
          </div>,
          document.body
        )
      : null;

  const notifPopover =
    mounted && openMenu === "notif"
      ? createPortal(
          <div className="fixed inset-0 z-[90]" onClick={() => setOpenMenu("none")}>
            <div
              className="zaa-pop fixed inset-x-3 top-16 mx-auto max-h-[calc(100dvh-5rem)] w-auto max-w-sm overflow-y-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-2xl sm:left-auto sm:right-4 sm:mx-0 sm:w-96"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2.5">
                <div>
                  <p className="text-xs font-bold">Notifikasi &amp; Update</p>
                  <p className="text-[10px] text-[var(--text-secondary)]">
                    Update Terbaru dari Admin ZAA&apos;DS
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllRead}
                      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-semibold text-[var(--accent)] hover:bg-[var(--accent)]/10 cursor-pointer"
                    >
                      <Check className="h-3 w-3" />
                      <span>Tandai semua dibaca</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setOpenMenu("none")}
                    className="rounded-md p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] sm:hidden cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="mt-2.5 max-h-80 space-y-2 overflow-y-auto pr-0.5">
                {announcements.length === 0 ? (
                  <p className="py-6 text-center text-xs text-[var(--text-secondary)]">
                    Belum ada pengumuman baru.
                  </p>
                ) : (
                  announcements.map((item) => {
                    const isUnread = !readIds.includes(item.id);
                    return (
                      <div
                        key={item.id}
                        className={`rounded-xl border p-3 text-xs transition ${
                          isUnread
                            ? "border-[var(--accent)]/40 bg-[var(--accent)]/6"
                            : "border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-full bg-[var(--accent)]/15 px-2 py-0.5 text-[10px] font-bold text-[var(--accent)]">
                            {item.badge_label || "Update Baru"}
                          </span>
                          {isUnread && <span className="h-2 w-2 rounded-full bg-orange-500" />}
                        </div>
                        <p className="mt-1.5 font-bold text-[var(--text-primary)]">{item.title}</p>
                        <p className="mt-0.5 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                          {item.message}
                        </p>
                        <div className="mt-2 flex items-center justify-between">
                          <Link
                            href={item.cta_href || "/kasus"}
                            onClick={() => {
                              markOneRead(item.id);
                              setOpenMenu("none");
                            }}
                            className="font-semibold text-[var(--accent)] hover:underline"
                          >
                            Coba Sekarang →
                          </Link>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  const celebrationModal =
    mounted && celebrationDays !== null && activeCelebrationBadge
      ? createPortal(
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
            onClick={() => setCelebrationDays(null)}
          >
            <div
              className="zaa-pop relative w-full max-w-sm rounded-2xl border border-orange-500/40 bg-[var(--bg-surface)] p-6 text-center shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                aria-label="Tutup"
                onClick={() => setCelebrationDays(null)}
                className="absolute right-3 top-3 rounded-lg p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>

              <ZaaSimpleMascot milestone={celebrationDays} />

              <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-orange-500/15 px-3 py-1 font-mono text-xs font-extrabold text-orange-600 dark:text-orange-400">
                <Flame className="h-3.5 w-3.5 fill-orange-500 text-orange-500" />
                <span>{celebrationDays} STREAK</span>
              </div>

              <h3 className="mt-3 text-xl font-extrabold tracking-tight">
                {activeCelebrationBadge.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                {activeCelebrationBadge.desc}
              </p>

              <button
                type="button"
                onClick={() => setCelebrationDays(null)}
                className="mt-5 w-full rounded-xl bg-[var(--accent)] py-2.5 text-xs font-bold text-white transition hover:opacity-95 cursor-pointer"
              >
                Lanjutkan Belajar
              </button>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <div ref={barRef} className="relative flex items-center gap-1 sm:gap-1.5">
      <button
        type="button"
        onClick={() => setOpenMenu((m) => (m === "streak" ? "none" : "streak"))}
        title={`Streak Belajar: ${streak.count} Hari`}
        className={`inline-flex h-8 items-center gap-1 rounded-lg border px-2 text-xs font-bold transition sm:h-10 sm:gap-1.5 sm:px-3 sm:text-sm cursor-pointer ${
          onAccent
            ? "border-amber-300/45 bg-amber-400/20 text-amber-100 hover:bg-amber-400/30"
            : "border-orange-500/35 bg-orange-500/10 text-orange-600 hover:bg-orange-500/20 dark:text-orange-400"
        }`}
      >
        <Flame className="zaa-flame h-3.5 w-3.5 shrink-0 fill-orange-400 text-orange-400 sm:h-4 sm:w-4" />
        <span className="font-mono">{streak.count}</span>
      </button>

      <button
        type="button"
        onClick={() => {
          setOpenMenu((m) => (m === "notif" ? "none" : "notif"));
          void fetchLiveAnnouncements();
        }}
        title="Notifikasi & Update Terbaru ZAA'DS"
        className={`relative inline-flex h-8 w-8 items-center justify-center rounded-lg border transition sm:h-10 sm:w-10 cursor-pointer ${
          onAccent
            ? "border-white/25 bg-white/12 text-white hover:bg-white/22"
            : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
        }`}
      >
        <Bell className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-orange-500 px-1 font-mono text-[9px] font-extrabold text-white shadow-xs">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {streakPopover}
      {notifPopover}
      {celebrationModal}
    </div>
  );
}
