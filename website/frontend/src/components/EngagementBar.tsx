"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Award, Bell, Check, Flame, Sparkles, X } from "lucide-react";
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
  { days: 50, title: "Legenda Api 50 Streak", desc: "Pencapaian elit 50 hari beruntun ala Duolingo!" },
  { days: 100, title: "Grandmaster 100 Hari", desc: "Dedikasi penuh menuju level Data Scientist profesional." },
];

const BUILTIN_UPDATES: SiteAnnouncement[] = [
  {
    id: -101,
    title: "Kompetisi Live Ala Kaggle & Big Scale 1,5 Juta Baris",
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
    message: "Latih CREATE/INSERT/UPDATE, pelajari padanan sintaks MySQL ke SQLite, audit Functional Dependency 1NF–BCNF, dan SQL Graph.",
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

/** Maskot geometris sederhana ZAA'DS ("Zaa") berbentuk burung hantu minimalis + api streak */
function ZaaSimpleMascot({ milestone }: { milestone: number }) {
  const isFiftyPlus = milestone >= 50;
  return (
    <div className="relative mx-auto flex h-28 w-28 items-center justify-center">
      {/* Lingkaran cahaya halus */}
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
        {/* Api di atas kepala saat streak >= 50 */}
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
        {/* Telinga geometris */}
        <polygon points="32,42 42,24 50,38" fill="#2f7d57" />
        <polygon points="88,42 78,24 70,38" fill="#2f7d57" />
        {/* Badan bulat minimalis */}
        <rect x="24" y="34" width="72" height="68" rx="34" fill="#2f7d57" />
        {/* Perut terang */}
        <ellipse cx="60" cy="78" rx="22" ry="18" fill="#e6f2ec" />
        {/* Mata besar ekspresif */}
        <circle cx="46" cy="56" r="11" fill="#ffffff" />
        <circle cx="74" cy="56" r="11" fill="#ffffff" />
        <circle cx="48" cy="56" r="5" fill="#18181b" />
        <circle cx="76" cy="56" r="5" fill="#18181b" />
        <circle cx="50" cy="54" r="1.8" fill="#ffffff" />
        <circle cx="78" cy="54" r="1.8" fill="#ffffff" />
        {/* Paruh oranye */}
        <polygon points="54,64 66,64 60,72" fill="#f59e0b" />
        {/* Sayap kecil melambai */}
        <ellipse cx="22" cy="68" rx="7" ry="13" transform="rotate(-18 22 68)" fill="#1f5c42" />
        <ellipse cx="98" cy="68" rx="7" ry="13" transform="rotate(18 98 68)" fill="#1f5c42" />
        {/* Kaki */}
        <rect x="44" y="99" width="10" height="5" rx="2.5" fill="#f59e0b" />
        <rect x="66" y="99" width="10" height="5" rx="2.5" fill="#f59e0b" />
      </svg>
    </div>
  );
}

interface EngagementBarProps {
  userId?: string;
}

export function EngagementBar({ userId }: EngagementBarProps) {
  const streakKey = `zaads_streak_v1_${userId || "guest"}`;
  const readKey = `zaads_read_notif_v1_${userId || "guest"}`;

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
  const barRef = useRef<HTMLDivElement>(null);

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

    // Cek apakah mencapai milestone baru (termasuk 50 Streak!)
    const hit = STREAK_BADGES.find(
      (b) => b.days === state.count && !state.celebratedMilestones.includes(b.days)
    );
    if (hit && hit.days >= 7) {
      state.celebratedMilestones = [...state.celebratedMilestones, hit.days];
      setCelebrationDays(hit.days);
    }

    window.localStorage.setItem(streakKey, JSON.stringify(state));
    setStreak(state);

    try {
      const savedRead = window.localStorage.getItem(readKey);
      if (savedRead) setReadIds(JSON.parse(savedRead) as number[]);
    } catch {
      // abaikan
    }
  }, [streakKey, readKey]);

  // Live Fetch Notifikasi Update dari Admin Backend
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

  useEffect(() => {
    void fetchLiveAnnouncements();
    const iv = setInterval(() => void fetchLiveAnnouncements(), 60000);
    return () => clearInterval(iv);
  }, [fetchLiveAnnouncements]);

  // Tutup popover bila klik di luar
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        setOpenMenu("none");
      }
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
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

  // 7 hari terakhir untuk strip api ala Duolingo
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

  return (
    <div ref={barRef} className="relative flex items-center gap-1.5">
      {/* Tombol Fire Streak */}
      <button
        type="button"
        onClick={() => setOpenMenu((m) => (m === "streak" ? "none" : "streak"))}
        title={`Streak Belajar: ${streak.count} Hari`}
        className="inline-flex items-center gap-1 rounded-lg border border-orange-500/35 bg-orange-500/10 px-2 py-1.5 text-xs font-bold text-orange-600 transition hover:bg-orange-500/20 dark:text-orange-400 cursor-pointer"
      >
        <Flame className="zaa-flame h-3.5 w-3.5 fill-orange-500 text-orange-500" />
        <span className="font-mono">{streak.count}</span>
      </button>

      {/* Tombol Lonceng Notifikasi Live */}
      <button
        type="button"
        onClick={() => {
          setOpenMenu((m) => (m === "notif" ? "none" : "notif"));
          void fetchLiveAnnouncements();
        }}
        title="Notifikasi & Update Terbaru ZAA'DS"
        className="relative inline-flex items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-1.5 text-[var(--text-secondary)] transition hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-orange-500 px-1 font-mono text-[9px] font-extrabold text-white shadow-xs">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {/* Popover Fire Streak & Badges */}
      {openMenu === "streak" && (
        <div className="zaa-pop absolute right-0 top-11 z-50 w-80 max-w-[92vw] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-xl">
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
            <span className="rounded-full bg-emerald-500/12 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
              Aktif Hari Ini
            </span>
          </div>

          {/* 7-day flame strip */}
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

          {/* Lencana Pencapaian */}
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
                return (
                  <button
                    key={b.days}
                    type="button"
                    onClick={() => {
                      setOpenMenu("none");
                      setCelebrationDays(b.days);
                    }}
                    className={`flex items-center gap-2 rounded-lg border p-2 text-left transition cursor-pointer ${
                      unlocked
                        ? "border-orange-500/40 bg-orange-500/8 hover:border-orange-500"
                        : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] opacity-70 hover:opacity-100"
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

          <button
            type="button"
            onClick={() => {
              setOpenMenu("none");
              setCelebrationDays(50);
            }}
            className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-orange-500 px-3 py-2 text-xs font-bold text-white transition hover:bg-orange-600 cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Simulasi 50 Streak</span>
          </button>
        </div>
      )}

      {/* Popover Live Admin Notifications */}
      {openMenu === "notif" && (
        <div className="zaa-pop absolute right-0 top-11 z-50 w-80 max-w-[92vw] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-xl sm:w-96">
          <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-2.5">
            <div>
              <p className="text-xs font-bold">Notifikasi &amp; Update</p>
              <p className="text-[10px] text-[var(--text-secondary)]">
                Update Terbaru dari Admin ZAA&apos;DS
              </p>
            </div>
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
      )}

      {/* Modal Selebrasi Maskot Sederhana (khususnya saat mencapai 50 Streak!) */}
      {celebrationDays !== null && activeCelebrationBadge && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
          onClick={() => setCelebrationDays(null)}
        >
          <div
            className="zaa-pop relative w-full max-w-sm rounded-2xl border border-orange-500/40 bg-[var(--bg-surface)] p-6 text-center shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setCelebrationDays(null)}
              className="absolute right-3 top-3 rounded-lg p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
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
        </div>
      )}
    </div>
  );
}
