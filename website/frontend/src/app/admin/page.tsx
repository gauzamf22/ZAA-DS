"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  Clock,
  Database,
  Eye,
  Monitor,
  Radio,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Users,
} from "lucide-react";
import { AuthUser, fetchOwnerOverview, getStoredUser, OwnerOverviewData, refreshAuthMe } from "@/lib/auth-client";

function relativeAgo(tsMs: number | null | undefined, nowMs: number): string {
  if (!tsMs) return "belum ada";
  const sec = Math.max(0, Math.floor((nowMs - tsMs) / 1000));
  if (sec < 10) return "baru saja";
  if (sec < 60) return `${sec} dtk lalu`;
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min} mnt lalu`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr} jam lalu`;
  return new Date(tsMs).toLocaleDateString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

function formatClock(tsMs: number): string {
  return new Date(tsMs).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
}

export default function OwnerAdminPage() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [checked, setChecked] = useState(false);
  const [data, setData] = useState<OwnerOverviewData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [userFilter, setUserFilter] = useState("");
  const [eventFilter, setEventFilter] = useState("all");

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetchOwnerOverview();
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengambil data pantauan.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const cached = getStoredUser();
    setUser(cached);
    void refreshAuthMe().then((fresh) => {
      setUser(fresh);
      setChecked(true);
      if (fresh?.role === "owner") {
        void loadOverview();
      }
    });
  }, [loadOverview]);

  useEffect(() => {
    if (!autoRefresh || user?.role !== "owner") return;
    const iv = setInterval(() => {
      void loadOverview();
    }, 10000);
    return () => clearInterval(iv);
  }, [autoRefresh, user?.role, loadOverview]);

  const filteredUsers = useMemo(() => {
    const list = data?.users || [];
    const q = userFilter.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.current_path || "").toLowerCase().includes(q)
    );
  }, [data?.users, userFilter]);

  const filteredEvents = useMemo(() => {
    const list = data?.recent_events || [];
    if (eventFilter === "all") return list;
    return list.filter((e) => e.event_type === eventFilter);
  }, [data?.recent_events, eventFilter]);

  if (!checked) {
    return (
      <div className="py-12 text-center text-sm text-[var(--text-secondary)]">
        Memeriksa hak akses Owner...
      </div>
    );
  }

  if (!user || user.role !== "owner") {
    return (
      <div className="mx-auto max-w-lg py-12">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-center">
          <ShieldAlert className="mx-auto h-10 w-10 text-amber-500" />
          <h1 className="mt-3 text-lg font-bold">Area Khusus Pemilik ZAA&apos;DS</h1>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
            Halaman pemantauan pengunjung real time ini dilindungi autentikasi backend dan hanya dapat dibuka oleh akun pemilik repositori.
          </p>
          <div className="mt-5 flex justify-center gap-2">
            <Link
              href="/auth"
              className="rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
            >
              Masuk Akun Owner
            </Link>
            <Link
              href="/"
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2 text-xs font-semibold"
            >
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const nowMs = data?.server_time_ms || Date.now();
  const sum = data?.summary;

  return (
    <div className="space-y-6">
      {/* Header Owner Monitor */}
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent)]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Owner Live Telemetry
            </span>
            {data?.storage && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-0.5 font-mono text-[10px] text-[var(--text-secondary)]">
                <Database className="h-3 w-3" />
                {data.storage.toUpperCase()}
              </span>
            )}
          </div>
          <h1 className="mt-1.5 text-xl font-extrabold tracking-tight sm:text-2xl">
            Pantauan Pengguna & Aktivitas Real Time ZAA&apos;DS
          </h1>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
            Pantau siapa yang sedang online, halaman yang dibuka, aksi belajar, dan seluruh akun terdaftar secara langsung.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setAutoRefresh((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
              autoRefresh
                ? "border-[var(--accent)] bg-[var(--accent)]/12 text-[var(--accent)]"
                : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]"
            }`}
          >
            <Radio className={`h-3.5 w-3.5 ${autoRefresh ? "animate-pulse" : ""}`} />
            <span>{autoRefresh ? "Live 10 dtk" : "Jeda Live"}</span>
          </button>
          <button
            type="button"
            onClick={() => void loadOverview()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Segarkan</span>
          </button>
        </div>
      </section>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-xs text-red-600 dark:text-red-400">
          {error}
        </div>
      )}

      {/* KPI Cards */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span>Online Sekarang</span>
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--accent)] animate-pulse" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold text-[var(--accent)]">{sum?.online_now ?? 0}</p>
          <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
            {sum?.online_members ?? 0} akun + {sum?.online_guests ?? 0} tamu (3 mnt terakhir)
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span>Akun Terdaftar</span>
            <Users className="h-4 w-4 text-[var(--accent)]" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold">{sum?.total_users ?? 0}</p>
          <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">Total pengguna Sign Up</p>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span>Aktivitas 24 Jam</span>
            <Activity className="h-4 w-4 text-[var(--accent)]" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold">{sum?.events_24h ?? 0}</p>
          <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">Kunjungan, kode, kuis, & AI chat</p>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span>Total Event Tercatat</span>
            <Eye className="h-4 w-4 text-[var(--accent)]" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold">{sum?.total_events ?? 0}</p>
          <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">Sepanjang waktu di database</p>
        </div>
      </section>

      {/* Sedang Online Sekarang & Halaman Terpopuler */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 lg:col-span-2">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold">Sedang Aktif di Website Sekarang ({data?.online_users.length ?? 0})</h2>
            <span className="text-[11px] text-[var(--text-secondary)]">Diperbarui otomatis tiap 10 detik</span>
          </div>

          <div className="mt-3 space-y-2">
            {(data?.online_users || []).length === 0 ? (
              <p className="rounded-lg border border-dashed border-[var(--border-subtle)] p-6 text-center text-xs text-[var(--text-secondary)]">
                Belum ada pengunjung lain yang terdeteksi dalam 3 menit terakhir.
              </p>
            ) : (
              (data?.online_users || []).map((item) => (
                <div
                  key={item.actor_key}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="h-2 w-2 shrink-0 rounded-full bg-[var(--accent)]" />
                      <span className="font-bold">{item.name}</span>
                      {item.email && <span className="font-mono text-[11px] text-[var(--text-secondary)]">{item.email}</span>}
                      <span className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[10px] uppercase">
                        {item.role}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-[11px] text-[var(--text-secondary)]">
                      Halaman: <code className="font-mono text-[var(--accent)]">{item.current_path}</code> | Aksi: {item.current_action}
                    </p>
                  </div>
                  <div className="text-right font-mono text-[10px] text-[var(--text-secondary)]">
                    <p className="inline-flex items-center gap-1">
                      <Monitor className="h-3 w-3" /> {item.device || "Web"}
                    </p>
                    <p>
                      {item.ip_masked} | {relativeAgo(item.last_seen_at, nowMs)}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <h2 className="text-sm font-bold">Halaman Paling Ramai (24 Jam)</h2>
          <div className="mt-3 space-y-2.5">
            {(data?.top_pages || []).length === 0 ? (
              <p className="text-xs text-[var(--text-secondary)]">Belum ada data kunjungan 24 jam terakhir.</p>
            ) : (
              (data?.top_pages || []).map((p) => {
                const maxHits = Math.max(1, ...(data?.top_pages || []).map((x) => Number(x.hits)));
                const pct = Math.max(8, Math.round((Number(p.hits) / maxHits) * 100));
                return (
                  <div key={p.path} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <code className="truncate font-mono text-[11px]">{p.path}</code>
                      <span className="shrink-0 font-mono font-bold text-[var(--accent)]">{p.hits}</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                      <div className="h-full rounded-full bg-[var(--accent)]" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>

      {/* Daftar Seluruh Akun Terdaftar */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-sm font-bold">Daftar Akun Terdaftar ({filteredUsers.length})</h2>
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-[var(--text-secondary)]" />
            <input
              type="text"
              value={userFilter}
              onChange={(e) => setUserFilter(e.target.value)}
              placeholder="Cari nama, email, halaman..."
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-1.5 pl-8 pr-3 text-xs outline-none focus:border-[var(--accent)]"
            />
          </div>
        </div>

        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-[11px] text-[var(--text-secondary)]">
                <th className="py-2 pr-3">Pengguna</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2 pr-3">Halaman & Aktivitas Terakhir</th>
                <th className="py-2 pr-3">Total Aksi</th>
                <th className="py-2">Terakhir Terlihat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {filteredUsers.map((u) => (
                <tr key={u.id}>
                  <td className="py-2.5 pr-3">
                    <p className="font-semibold">{u.name}</p>
                    <p className="font-mono text-[11px] text-[var(--text-secondary)]">{u.email}</p>
                  </td>
                  <td className="py-2.5 pr-3">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        u.is_online
                          ? "bg-[var(--accent)]/15 text-[var(--accent)]"
                          : "bg-[var(--bg-subtle)] text-[var(--text-secondary)]"
                      }`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${u.is_online ? "bg-[var(--accent)]" : "bg-zinc-400"}`} />
                      {u.is_online ? "Online" : "Offline"} ({u.role})
                    </span>
                  </td>
                  <td className="py-2.5 pr-3">
                    <code className="font-mono text-[11px] text-[var(--accent)]">{u.current_path || "/"}</code>
                    <p className="text-[11px] text-[var(--text-secondary)]">{u.current_action || "Terdaftar"}</p>
                  </td>
                  <td className="py-2.5 pr-3 font-mono font-semibold">{u.total_events ?? 0}</td>
                  <td className="py-2.5 font-mono text-[11px] text-[var(--text-secondary)]">
                    {relativeAgo(u.last_seen_at || u.last_login_at, nowMs)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Live Activity Feed */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold">Log Aktivitas Terbaru ({filteredEvents.length})</h2>
          <div className="flex flex-wrap gap-1.5 text-[11px]">
            {[
              ["all", "Semua"],
              ["page_view", "Halaman"],
              ["signup", "Sign Up"],
              ["signin", "Sign In"],
              ["ai_chat", "AI Chat"],
            ].map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setEventFilter(id)}
                className={`rounded-lg border px-2.5 py-1 font-semibold cursor-pointer ${
                  eventFilter === id
                    ? "border-[var(--accent)] bg-[var(--accent)]/12 text-[var(--accent)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-3 max-h-[420px] space-y-1.5 overflow-y-auto pr-1">
          {filteredEvents.map((ev) => (
            <div
              key={ev.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs"
            >
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[var(--text-secondary)]">
                  <Clock className="h-3 w-3" />
                  {formatClock(ev.created_at)}
                </span>
                <span className="rounded bg-[var(--accent)]/12 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--accent)]">
                  {ev.event_type}
                </span>
                <span className="font-semibold">{ev.name}</span>
                {ev.email && <span className="hidden font-mono text-[11px] text-[var(--text-secondary)] sm:inline">({ev.email})</span>}
                <span className="text-[var(--text-secondary)]">{ev.detail}</span>
                <code className="truncate font-mono text-[11px] text-[var(--accent)]">{ev.path}</code>
              </div>
              <span className="shrink-0 font-mono text-[10px] text-[var(--text-secondary)]">{ev.ip_masked}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
