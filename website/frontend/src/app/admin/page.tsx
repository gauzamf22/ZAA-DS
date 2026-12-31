"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  Bell,
  CheckCircle2,
  Clock,
  Database,
  Eye,
  KeyRound,
  Lock,
  Monitor,
  Plus,
  Radio,
  RefreshCw,
  Search,
  Send,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Trophy,
  Upload,
  Users,
  X,
} from "lucide-react";
import {
  AuthUser,
  changeOwnPassword,
  deleteAdminUser,
  fetchOwnerOverview,
  getAuthToken,
  getStoredUser,
  OwnerOverviewData,
  refreshAuthMe,
} from "@/lib/auth-client";
import { getBackendUrl } from "@/lib/backend-client";

type AdminTab = "overview" | "users" | "activity" | "competitions" | "announcements" | "security";

interface HostedCompSummary {
  id: string;
  title: string;
  level?: string;
  metric_short?: string;
  metric_key?: string;
  id_col?: string;
  target?: string;
  baseline_score?: number;
  gauza_score?: number;
  has_train?: boolean;
  has_test?: boolean;
  updated_at?: string;
}

interface AdminAnnouncementItem {
  id: number;
  title: string;
  message: string;
  badge_label: string;
  cta_href: string;
  created_at: string;
}

function relativeAgo(tsMs: number | null | undefined, nowMs: number): string {
  if (!tsMs) return "belum ada";
  const sec = Math.max(0, Math.floor((nowMs - tsMs) / 1000));
  if (sec < 10) return "baru saja";
  if (sec < 60) return `${sec} dtk lalu`;
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min} mnt lalu`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr} jam lalu`;
  return new Date(tsMs).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatClock(tsMs: number): string {
  return new Date(tsMs).toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
}

export default function OwnerAdminPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [checked, setChecked] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [data, setData] = useState<OwnerOverviewData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [autoRefresh, setAutoRefresh] = useState(true);

  const [userFilter, setUserFilter] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | "owner" | "member" | "online">("all");
  const [eventFilter, setEventFilter] = useState("all");
  const [selectedUserEmail, setSelectedUserEmail] = useState<string>("");
  const [deletingId, setDeletingId] = useState<string>("");

  const [oldPw, setOldPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [pwLoading, setPwLoading] = useState(false);
  const [pwMsg, setPwMsg] = useState("");
  const [pwErr, setPwErr] = useState("");

  // State Host Kompetisi Live & Notifikasi Web (Live Fetch & Auto-Scoring)
  const [hostedComps, setHostedComps] = useState<HostedCompSummary[]>([]);
  const [showCreateCompForm, setShowCreateCompForm] = useState(false);
  const [compTitle, setCompTitle] = useState("");
  const [compSlug, setCompSlug] = useState("");
  const [compLevel, setCompLevel] = useState<"Pemula" | "Menengah" | "Lanjut">("Menengah");
  const [compMetric, setCompMetric] = useState("macro_f1");
  const [compIdCol, setCompIdCol] = useState("id");
  const [compTargetCol, setCompTargetCol] = useState("target");
  const [compBaseline, setCompBaseline] = useState("0.70");
  const [compGauza, setCompGauza] = useState("0.85");
  const [compDesc, setCompDesc] = useState("");
  const [compRules, setCompRules] = useState("");
  const [compStarterCode, setCompStarterCode] = useState("");
  const [trainFile, setTrainFile] = useState<File | null>(null);
  const [testFile, setTestFile] = useState<File | null>(null);
  const [solutionFile, setSolutionFile] = useState<File | null>(null);
  const [hostingBusy, setHostingBusy] = useState(false);

  // Buka otomatis tab & form jika diarahkan dari kartu "+" di /kasus
  useEffect(() => {
    if (typeof window === "undefined") return;
    const sp = new URLSearchParams(window.location.search);
    const t = sp.get("tab") as AdminTab | null;
    if (t && ["overview", "users", "competitions", "announcements", "activity", "security"].includes(t)) {
      setActiveTab(t);
    }
    if (sp.get("create") === "1") {
      setShowCreateCompForm(true);
    }
  }, []);

  const [siteAnns, setSiteAnns] = useState<AdminAnnouncementItem[]>([]);
  const [annTitle, setAnnTitle] = useState("");
  const [annMessage, setAnnMessage] = useState("");
  const [annBadge, setAnnBadge] = useState("Update Baru");
  const [annHref, setAnnHref] = useState("/kasus");
  const [annBusy, setAnnBusy] = useState(false);

  const loadHostedAndAnnouncements = useCallback(async () => {
    try {
      const base = getBackendUrl();
      const [cRes, aRes] = await Promise.all([
        fetch(`${base}/api/competitions/catalog`, { cache: "no-store" }),
        fetch(`${base}/api/competitions/announcements`, { cache: "no-store" }),
      ]);
      if (cRes.ok) {
        const cd = await cRes.json();
        setHostedComps(Array.isArray(cd.competitions) ? cd.competitions : []);
      }
      if (aRes.ok) {
        const ad = await aRes.json();
        setSiteAnns(Array.isArray(ad.announcements) ? ad.announcements : []);
      }
    } catch {
      // abaikan bila offline
    }
  }, []);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetchOwnerOverview();
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengambil data pantauan Admin.");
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
        void loadHostedAndAnnouncements();
      } else if (fresh) {
        // User biasa (member) tidak punya akses Admin, langsung kembalikan ke Workspace
        router.replace("/workspace");
      }
    });
  }, [loadOverview, router]);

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
    return list.filter((u) => {
      if (roleFilter === "owner" && u.role !== "owner") return false;
      if (roleFilter === "member" && u.role !== "member") return false;
      if (roleFilter === "online" && !u.is_online) return false;
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.current_path || "").toLowerCase().includes(q)
      );
    });
  }, [data?.users, userFilter, roleFilter]);

  const filteredEvents = useMemo(() => {
    let list = data?.recent_events || [];
    if (eventFilter !== "all") {
      list = list.filter((e) => e.event_type === eventFilter);
    }
    if (selectedUserEmail) {
      list = list.filter((e) => (e.email || "").toLowerCase() === selectedUserEmail.toLowerCase());
    }
    return list;
  }, [data?.recent_events, eventFilter, selectedUserEmail]);

  const handleDeleteMember = async (id: string, email: string) => {
    if (!window.confirm(`Hapus akun pengguna ${email} dari database?`)) return;
    setDeletingId(id);
    setNotice("");
    setError("");
    try {
      await deleteAdminUser(id);
      setNotice(`Akun ${email} berhasil dihapus.`);
      await loadOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menghapus akun.");
    } finally {
      setDeletingId("");
    }
  };

  const handleHostCompetition = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!solutionFile) {
      setError("File kunci jawaban (solution.csv / .parquet) wajib diunggah agar sistem dapat menghitung skor submission secara otomatis.");
      return;
    }
    setHostingBusy(true);
    setError("");
    setNotice("");
    try {
      const fd = new FormData();
      fd.append("title", compTitle.trim());
      fd.append("slug", compSlug.trim());
      fd.append("level", compLevel);
      fd.append("metric_key", compMetric);
      fd.append("id_col", compIdCol.trim() || "id");
      fd.append("target_col", compTargetCol.trim() || "target");
      fd.append("baseline_score", compBaseline || "0.70");
      fd.append("gauza_score", compGauza || "0.85");
      fd.append("problem_statement", compDesc.trim());
      fd.append("rules_text", compRules.trim());
      fd.append("starter_code", compStarterCode.trim());
      if (trainFile) fd.append("train_file", trainFile);
      if (testFile) fd.append("test_file", testFile);
      fd.append("solution_file", solutionFile);

      const res = await fetch(`${getBackendUrl()}/api/competitions/admin/host`, {
        method: "POST",
        headers: { Authorization: `Bearer ${getAuthToken()}` },
        body: fd,
      });
      const out = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(out.detail || `HTTP ${res.status}`);
      }
      setNotice(`Kompetisi "${out.competition?.title || compTitle}" berhasil dipublikasikan live! Pengguna langsung bisa mengunduh train/test & submit CSV di /kasus.`);
      setCompTitle("");
      setCompSlug("");
      setCompDesc("");
      setCompRules("");
      setCompStarterCode("");
      setTrainFile(null);
      setTestFile(null);
      setSolutionFile(null);
      setShowCreateCompForm(false);
      await loadHostedAndAnnouncements();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mempublikasikan kompetisi.");
    } finally {
      setHostingBusy(false);
    }
  };

  const handleDeleteHostedComp = async (compId: string, title: string) => {
    if (!window.confirm(`Hapus kompetisi live "${title}" (${compId}) beserta dataset & kunci jawabannya?`)) return;
    setError("");
    setNotice("");
    try {
      const res = await fetch(`${getBackendUrl()}/api/competitions/admin/host/${encodeURIComponent(compId)}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${getAuthToken()}` },
      });
      if (!res.ok) {
        const out = await res.json().catch(() => ({}));
        throw new Error(out.detail || `HTTP ${res.status}`);
      }
      setNotice(`Kompetisi "${title}" berhasil dihapus.`);
      await loadHostedAndAnnouncements();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menghapus kompetisi.");
    }
  };

  const handleCreateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    setAnnBusy(true);
    setError("");
    setNotice("");
    try {
      const res = await fetch(`${getBackendUrl()}/api/competitions/admin/announcements`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getAuthToken()}`,
        },
        body: JSON.stringify({
          title: annTitle.trim(),
          message: annMessage.trim(),
          badge_label: annBadge.trim() || "Update Baru",
          cta_href: annHref.trim() || "/kasus",
        }),
      });
      const out = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(out.detail || `HTTP ${res.status}`);
      }
      setNotice(`Notifikasi "${annTitle.trim()}" berhasil dikirim ke lonceng notifikasi semua pengguna!`);
      setAnnTitle("");
      setAnnMessage("");
      await loadHostedAndAnnouncements();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengirim notifikasi.");
    } finally {
      setAnnBusy(false);
    }
  };

  const handleDeleteAnnouncement = async (id: number) => {
    setError("");
    try {
      const res = await fetch(`${getBackendUrl()}/api/competitions/admin/announcements/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${getAuthToken()}` },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      await loadHostedAndAnnouncements();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menghapus notifikasi.");
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwErr("");
    setPwMsg("");
    setPwLoading(true);
    try {
      await changeOwnPassword(oldPw, newPw);
      setOldPw("");
      setNewPw("");
      setPwMsg("Kata sandi Admin berhasil diperbarui.");
    } catch (err) {
      setPwErr(err instanceof Error ? err.message : "Gagal mengubah kata sandi.");
    } finally {
      setPwLoading(false);
    }
  };

  if (!checked) {
    return (
      <div className="py-12 text-center text-sm text-[var(--text-secondary)]">
        Memverifikasi hak akses Admin ZAA&apos;DS...
      </div>
    );
  }

  if (!user || user.role !== "owner") {
    return (
      <div className="mx-auto max-w-lg py-12">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-center">
          <ShieldAlert className="mx-auto h-10 w-10 text-amber-500" />
          <h1 className="mt-3 text-lg font-bold">Area Khusus Admin ZAA&apos;DS</h1>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
            Halaman ini dilindungi validasi CORS dan peran backend (RBAC). Pengguna biasa hanya mengakses Workspace belajar.
          </p>
          <div className="mt-5 flex justify-center gap-2">
            <Link
              href="/workspace"
              className="rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
            >
              Kembali ke Workspace
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const nowMs = data?.server_time_ms || Date.now();
  const sum = data?.summary;
  const totalMembers = (data?.users || []).filter((u) => u.role !== "owner").length;

  const tabs: Array<{ id: AdminTab; label: string; count?: number }> = [
    { id: "overview", label: "Ringkasan & Online", count: sum?.online_now ?? 0 },
    { id: "users", label: "Section User", count: sum?.total_users ?? 0 },
    { id: "competitions", label: "Host Kompetisi Live", count: hostedComps.length },
    { id: "announcements", label: "Notifikasi Web", count: siteAnns.length },
    { id: "activity", label: "Log Aktivitas", count: data?.recent_events.length ?? 0 },
    { id: "security", label: "CORS & Keamanan" },
  ];

  return (
    <div className="space-y-6">
      {/* Header Panel Admin */}
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent)]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Panel Admin ZAA&apos;DS
            </span>
            {data?.storage && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-0.5 font-mono text-[10px] text-[var(--text-secondary)]">
                <Database className="h-3 w-3" />
                {data.storage.toUpperCase()}
              </span>
            )}
            <span className="inline-flex items-center gap-1 rounded-full border border-[var(--accent)]/30 bg-[var(--accent)]/10 px-2 py-0.5 font-mono text-[10px] text-[var(--accent)]">
              <Lock className="h-3 w-3" />
              CORS + RBAC Aktif
            </span>
          </div>
          <h1 className="mt-1.5 text-xl font-extrabold tracking-tight sm:text-2xl">
            Pusat Pantauan Admin & Manajemen User
          </h1>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
            Akses eksklusif pemilik: pantau pengunjung online, kelola daftar user, audit aktivitas, dan cek validasi CORS secara langsung.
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

      {notice && (
        <div className="rounded-xl border border-[var(--accent)]/40 bg-[var(--accent)]/10 p-4 text-xs text-[var(--accent)]">
          {notice}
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
            {sum?.online_members ?? 0} akun + {sum?.online_guests ?? 0} tamu (3 mnt)
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
            <span>Total User</span>
            <Users className="h-4 w-4 text-[var(--accent)]" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold">{sum?.total_users ?? 0}</p>
          <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
            {totalMembers} member + 1 admin
          </p>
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
            <span>Total Event DB</span>
            <Eye className="h-4 w-4 text-[var(--accent)]" />
          </div>
          <p className="mt-2 font-mono text-2xl font-bold">{sum?.total_events ?? 0}</p>
          <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">Tercatat persisten di PostgreSQL</p>
        </div>
      </section>

      {/* Navigasi Section Admin */}
      <div className="flex flex-wrap gap-2 border-b border-[var(--border-subtle)] pb-3">
        {tabs.map((t) => {
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                active
                  ? "bg-[var(--accent)] text-white"
                  : "border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
              }`}
            >
              <span>{t.label}</span>
              {typeof t.count === "number" && (
                <span
                  className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                    active ? "bg-white/20 text-white" : "bg-[var(--bg-canvas)] text-[var(--text-secondary)]"
                  }`}
                >
                  {t.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* TAB 1: Ringkasan & Online Live */}
      {activeTab === "overview" && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 lg:col-span-2">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold">Sedang Aktif Sekarang ({data?.online_users.length ?? 0})</h2>
              <span className="text-[11px] text-[var(--text-secondary)]">Otomatis tiap 10 detik</span>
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
      )}

      {/* TAB 2: Section User Lengkap (Khusus Admin) */}
      {activeTab === "users" && (
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold">Section Manajemen User ({filteredUsers.length})</h2>
              <p className="text-[11px] text-[var(--text-secondary)]">
                Pantau seluruh pengguna yang masuk, lihat log per user, atau hapus akun uji coba.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex gap-1">
                {(
                  [
                    ["all", "Semua"],
                    ["online", "Online"],
                    ["member", "User"],
                    ["owner", "Admin"],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setRoleFilter(id)}
                    className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                      roleFilter === id
                        ? "border-[var(--accent)] bg-[var(--accent)]/12 text-[var(--accent)]"
                        : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div className="relative w-full sm:w-56">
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
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[740px] text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-[11px] text-[var(--text-secondary)]">
                  <th className="py-2 pr-3">Pengguna</th>
                  <th className="py-2 pr-3">Status & Peran</th>
                  <th className="py-2 pr-3">Halaman & Aktivitas Terakhir</th>
                  <th className="py-2 pr-3">Total Aksi</th>
                  <th className="py-2 pr-3">Terakhir Aktif</th>
                  <th className="py-2 text-right">Aksi Admin</th>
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
                        {u.is_online ? "Online" : "Offline"} · {u.role === "owner" ? "Admin" : "User"}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3">
                      <code className="font-mono text-[11px] text-[var(--accent)]">{u.current_path || "/"}</code>
                      <p className="text-[11px] text-[var(--text-secondary)]">{u.current_action || "Terdaftar"}</p>
                    </td>
                    <td className="py-2.5 pr-3 font-mono font-semibold">{u.total_events ?? 0}</td>
                    <td className="py-2.5 pr-3 font-mono text-[11px] text-[var(--text-secondary)]">
                      {relativeAgo(u.last_seen_at || u.last_login_at, nowMs)}
                    </td>
                    <td className="py-2.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedUserEmail(u.email);
                            setActiveTab("activity");
                          }}
                          className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 py-1 text-[11px] font-semibold hover:border-[var(--accent)] cursor-pointer"
                        >
                          Log
                        </button>
                        {u.role !== "owner" && (
                          <button
                            type="button"
                            disabled={deletingId === u.id}
                            onClick={() => void handleDeleteMember(u.id, u.email)}
                            title="Hapus user"
                            className="rounded-md border border-red-500/30 bg-red-500/10 p-1 text-red-500 hover:bg-red-500/20 disabled:opacity-50 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* TAB 3: Log Aktivitas Real Time */}
      {activeTab === "activity" && (
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-bold">Log Aktivitas Terbaru ({filteredEvents.length})</h2>
              {selectedUserEmail && (
                <button
                  type="button"
                  onClick={() => setSelectedUserEmail("")}
                  className="rounded-full bg-[var(--accent)]/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--accent)] cursor-pointer"
                >
                  Filter: {selectedUserEmail} (Hapus)
                </button>
              )}
            </div>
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

          <div className="mt-3 max-h-[460px] space-y-1.5 overflow-y-auto pr-1">
            {filteredEvents.length === 0 ? (
              <p className="py-6 text-center text-xs text-[var(--text-secondary)]">
                Belum ada log yang cocok dengan filter ini.
              </p>
            ) : (
              filteredEvents.map((ev) => (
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
                    {ev.email && (
                      <span className="hidden font-mono text-[11px] text-[var(--text-secondary)] sm:inline">
                        ({ev.email})
                      </span>
                    )}
                    <span className="text-[var(--text-secondary)]">{ev.detail}</span>
                    <code className="truncate font-mono text-[11px] text-[var(--accent)]">{ev.path}</code>
                  </div>
                  <span className="shrink-0 font-mono text-[10px] text-[var(--text-secondary)]">{ev.ip_masked}</span>
                </div>
              ))
            )}
          </div>
        </section>
      )}

      {/* TAB 4A: Host Kompetisi Live (Kartu "+" untuk Tambah Kompetisi & Daftar Kartu Aktif) */}
      {activeTab === "competitions" && (
        <div className="space-y-5">
          {/* Grid Kartu Kompetisi + Kartu "+" Tambah Baru */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <button
              type="button"
              onClick={() => setShowCreateCompForm((v) => !v)}
              className={`group flex min-h-[168px] flex-col items-center justify-center gap-2.5 rounded-2xl border-2 border-dashed p-5 text-center transition cursor-pointer ${
                showCreateCompForm
                  ? "border-[var(--accent)] bg-[var(--accent)]/12"
                  : "border-[var(--accent)]/45 bg-[var(--bg-surface)] hover:border-[var(--accent)] hover:bg-[var(--accent)]/6"
              }`}
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--accent)]/40 bg-[var(--bg-canvas)] text-[var(--accent)] transition-transform group-hover:scale-110">
                {showCreateCompForm ? <X className="h-5 w-5" /> : <Plus className="h-6 w-6" />}
              </div>
              <div>
                <p className="text-sm font-extrabold text-[var(--accent)]">
                  {showCreateCompForm ? "Tutup Form Tambah Kompetisi" : "Tambah Kompetisi Baru"}
                </p>
                <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                  Lengkapi dataset train/test, kunci jawaban solution, metrik, aturan, dan kode starter.
                </p>
              </div>
            </button>

            {hostedComps.map((c) => (
              <div
                key={c.id}
                className="flex min-h-[168px] flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-xs"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="rounded bg-emerald-600/15 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                      LIVE · {c.level || "Menengah"}
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleDeleteHostedComp(c.id, c.title)}
                      title="Hapus kompetisi live"
                      className="rounded-lg border border-red-500/30 bg-red-500/10 p-1.5 text-red-500 hover:bg-red-500/20 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <p className="mt-2 text-sm font-bold text-[var(--text-primary)]">{c.title}</p>
                  <p className="mt-1 font-mono text-[10px] text-[var(--accent)]">
                    /{c.id} · Metrik: {c.metric_short || c.metric_key}
                  </p>
                </div>
                <div className="mt-3 border-t border-[var(--border-subtle)] pt-2 font-mono text-[10px] text-[var(--text-secondary)]">
                  ID: {c.id_col || "id"} · Target: {c.target || "target"} · Solution: Terkunci
                </div>
              </div>
            ))}
          </div>

          {showCreateCompForm && (
            <section className="zaa-pop rounded-2xl border border-[var(--accent)]/45 bg-[var(--bg-surface)] p-4 sm:p-6">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Trophy className="h-4 w-4 text-amber-600" />
                  <h2 className="text-sm font-bold">Form Requirement Lengkap Kompetisi Baru</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCreateCompForm(false)}
                  className="rounded-lg p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Unggah dataset <code>train</code>, <code>test</code>, dan kunci jawaban rahasia <code>solution.csv</code> (maks. 20 MB per file; pakai Parquet ZSTD untuk setara ~200 MB CSV). Kompetisi langsung muncul sebagai kartu baru di <code>/kasus</code>.
              </p>

              <form onSubmit={handleHostCompetition} className="mt-4 space-y-3 text-xs">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block font-semibold text-[var(--text-secondary)]">Judul Kompetisi *</label>
                    <input
                      type="text"
                      required
                      value={compTitle}
                      onChange={(e) => setCompTitle(e.target.value)}
                      placeholder="Contoh: ZAA'DS Churn Challenge 2026"
                      className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 outline-none focus:border-[var(--accent)]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold text-[var(--text-secondary)]">Slug ID (opsional)</label>
                    <input
                      type="text"
                      value={compSlug}
                      onChange={(e) => setCompSlug(e.target.value)}
                      placeholder="otomatis-dari-judul"
                      className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 font-mono outline-none focus:border-[var(--accent)]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div>
                    <label className="mb-1 block font-semibold text-[var(--text-secondary)]">Level</label>
                    <select
                      value={compLevel}
                      onChange={(e) => setCompLevel(e.target.value as "Pemula" | "Menengah" | "Lanjut")}
                      className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-2 outline-none focus:border-[var(--accent)]"
                    >
                      <option value="Pemula">Pemula</option>
                      <option value="Menengah">Menengah</option>
                      <option value="Lanjut">Lanjut</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold text-[var(--text-secondary)]">Metrik Auto-Score</label>
                    <select
                      value={compMetric}
                      onChange={(e) => setCompMetric(e.target.value)}
                      className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-2 font-mono outline-none focus:border-[var(--accent)]"
                    >
                      <option value="macro_f1">macro_f1</option>
                      <option value="roc_auc">roc_auc</option>
                      <option value="accuracy">accuracy</option>
                      <option value="rmse">rmse</option>
                      <option value="rmsle">rmsle</option>
                      <option value="mae">mae</option>
                      <option value="log_loss">log_loss</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold text-[var(--text-secondary)]">Kolom ID *</label>
                    <input
                      type="text"
                      required
                      value={compIdCol}
                      onChange={(e) => setCompIdCol(e.target.value)}
                      className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-2 font-mono outline-none focus:border-[var(--accent)]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold text-[var(--text-secondary)]">Kolom Target *</label>
                    <input
                      type="text"
                      required
                      value={compTargetCol}
                      onChange={(e) => setCompTargetCol(e.target.value)}
                      className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-2 font-mono outline-none focus:border-[var(--accent)]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block font-semibold text-[var(--text-secondary)]">Skor Baseline Resmi</label>
                    <input
                      type="number"
                      step="0.0001"
                      value={compBaseline}
                      onChange={(e) => setCompBaseline(e.target.value)}
                      className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 font-mono outline-none focus:border-[var(--accent)]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold text-[var(--text-secondary)]">Skor Submission Gauza (Rank 1)</label>
                    <input
                      type="number"
                      step="0.0001"
                      value={compGauza}
                      onChange={(e) => setCompGauza(e.target.value)}
                      className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 font-mono outline-none focus:border-[var(--accent)]"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block font-semibold text-[var(--text-secondary)]">Deskripsi Soal &amp; Konteks Dataset</label>
                  <textarea
                    rows={2}
                    value={compDesc}
                    onChange={(e) => setCompDesc(e.target.value)}
                    placeholder="Jelaskan konteks dataset, target prediksi, dan tantangan utamanya..."
                    className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 outline-none focus:border-[var(--accent)]"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block font-semibold text-[var(--text-secondary)]">Aturan &amp; Kriteria (satu per baris)</label>
                    <textarea
                      rows={3}
                      value={compRules}
                      onChange={(e) => setCompRules(e.target.value)}
                      placeholder="Unggah submission.csv dengan kolom id dan target tanpa NaN."
                      className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 outline-none focus:border-[var(--accent)]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold text-[var(--text-secondary)]">Starter Code Python (opsional)</label>
                    <textarea
                      rows={3}
                      value={compStarterCode}
                      onChange={(e) => setCompStarterCode(e.target.value)}
                      placeholder="import pandas as pd&#10;# Kode baseline awal untuk peserta..."
                      className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 font-mono outline-none focus:border-[var(--accent)]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  <label className="flex flex-col gap-1 rounded-xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 cursor-pointer hover:border-[var(--accent)]">
                    <span className="font-semibold text-[var(--text-primary)]">Train (.csv / .parquet)</span>
                    <span className="truncate font-mono text-[10px] text-[var(--text-secondary)]">
                      {trainFile ? trainFile.name : "Opsional (bisa diunduh user)"}
                    </span>
                    <input
                      type="file"
                      accept=".csv,.parquet"
                      className="hidden"
                      onChange={(e) => setTrainFile(e.target.files?.[0] || null)}
                    />
                  </label>

                  <label className="flex flex-col gap-1 rounded-xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 cursor-pointer hover:border-[var(--accent)]">
                    <span className="font-semibold text-[var(--text-primary)]">Test (.csv / .parquet)</span>
                    <span className="truncate font-mono text-[10px] text-[var(--text-secondary)]">
                      {testFile ? testFile.name : "Opsional (bisa diunduh user)"}
                    </span>
                    <input
                      type="file"
                      accept=".csv,.parquet"
                      className="hidden"
                      onChange={(e) => setTestFile(e.target.files?.[0] || null)}
                    />
                  </label>

                  <label className="flex flex-col gap-1 rounded-xl border border-dashed border-amber-500/50 bg-amber-500/8 p-3 cursor-pointer hover:border-amber-500">
                    <span className="font-bold text-amber-700 dark:text-amber-300">Kunci Solution * (Rahasia)</span>
                    <span className="truncate font-mono text-[10px] text-[var(--text-secondary)]">
                      {solutionFile ? solutionFile.name : "Wajib! Tertutup dari user"}
                    </span>
                    <input
                      type="file"
                      accept=".csv,.parquet"
                      className="hidden"
                      onChange={(e) => setSolutionFile(e.target.files?.[0] || null)}
                    />
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={hostingBusy}
                  className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-2.5 text-xs font-bold text-white hover:opacity-95 disabled:opacity-50 cursor-pointer"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>{hostingBusy ? "Mengunggah & Mempublikasikan..." : "Publikasikan Kompetisi Live"}</span>
                </button>
              </form>
            </section>
          )}
        </div>
      )}

      {/* TAB 4B: Broadcast Notifikasi Update ke Lonceng Pengguna */}
      {activeTab === "announcements" && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 lg:col-span-6">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-[var(--accent)]" />
              <h2 className="text-sm font-bold">Kirim Notifikasi Update ke Semua Pengguna</h2>
            </div>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Notifikasi langsung tampil di lonceng navbar seluruh pengguna beserta tombol aksi menuju fitur atau kompetisi baru.
            </p>
            <form onSubmit={handleCreateAnnouncement} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-semibold text-[var(--text-secondary)]">Judul Pengumuman *</label>
                <input
                  type="text"
                  required
                  minLength={3}
                  value={annTitle}
                  onChange={(e) => setAnnTitle(e.target.value)}
                  placeholder="Contoh: Rilis Fitur Baru Kaggle Auto-Scoring & Dataset 1,5 Juta Baris!"
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 outline-none focus:border-[var(--accent)]"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-[var(--text-secondary)]">Pesan Singkat *</label>
                <textarea
                  rows={3}
                  required
                  minLength={5}
                  value={annMessage}
                  onChange={(e) => setAnnMessage(e.target.value)}
                  placeholder="Tulis info fitur baru, event lomba, atau dataset yang bisa langsung dicoba pengguna..."
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 outline-none focus:border-[var(--accent)]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block font-semibold text-[var(--text-secondary)]">Label Badge</label>
                  <input
                    type="text"
                    value={annBadge}
                    onChange={(e) => setAnnBadge(e.target.value)}
                    placeholder="Update Baru"
                    className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 outline-none focus:border-[var(--accent)]"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-[var(--text-secondary)]">Tautan Tujuan</label>
                  <input
                    type="text"
                    value={annHref}
                    onChange={(e) => setAnnHref(e.target.value)}
                    placeholder="/kasus"
                    className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 font-mono outline-none focus:border-[var(--accent)]"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={annBusy}
                className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2.5 text-xs font-bold text-white hover:opacity-95 disabled:opacity-50 cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{annBusy ? "Mengirim..." : "Kirim Notifikasi ke Semua Pengguna"}</span>
              </button>
            </form>
          </section>

          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 lg:col-span-6">
            <h2 className="text-sm font-bold">Riwayat Notifikasi Aktif ({siteAnns.length})</h2>
            <div className="mt-3 space-y-2.5">
              {siteAnns.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[var(--border-subtle)] p-6 text-center text-xs text-[var(--text-secondary)]">
                  Belum ada pengumuman dari Admin.
                </p>
              ) : (
                siteAnns.map((a) => (
                  <div
                    key={a.id}
                    className="flex items-start justify-between gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs"
                  >
                    <div className="min-w-0">
                      <span className="rounded-full bg-[var(--accent)]/15 px-2 py-0.5 text-[10px] font-bold text-[var(--accent)]">
                        {a.badge_label}
                      </span>
                      <p className="mt-1 font-bold">{a.title}</p>
                      <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">{a.message}</p>
                      <code className="mt-1 block font-mono text-[10px] text-[var(--accent)]">{a.cta_href}</code>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleDeleteAnnouncement(a.id)}
                      className="rounded-lg border border-red-500/30 bg-red-500/10 p-1.5 text-red-500 hover:bg-red-500/20 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      )}

      {/* TAB 4: Validasi CORS, Pemisahan Role Admin vs User, & Ganti Kata Sandi Admin */}
      {activeTab === "security" && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
            <div>
              <h2 className="text-sm font-bold">Validasi CORS & Pemisahan Peran (Admin vs User)</h2>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">
                Seluruh endpoint autentikasi dan admin dilindungi whitelist Origin CORS ketat dan validasi peran langsung ke database.
              </p>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5">
                <span className="font-semibold">Penegakan CORS Origin</span>
                <span className="inline-flex items-center gap-1 font-mono font-semibold text-[var(--accent)]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  AKTIF (403 untuk domain asing)
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5">
                <span className="font-semibold">Pemisahan Admin vs User</span>
                <span className="inline-flex items-center gap-1 font-mono font-semibold text-[var(--accent)]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  RBAC DB + Route Guard
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 py-2.5">
                <span className="font-semibold">Origin Request Saat Ini</span>
                <code className="font-mono text-[11px] text-[var(--accent)]">
                  {data?.security?.request_origin || "terverifikasi"}
                </code>
              </div>
            </div>

            <div>
              <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Whitelist Origin Diizinkan
              </p>
              <div className="flex flex-wrap gap-1.5">
                {(
                  data?.security?.allowed_origins || [
                    "https://zaa-ds.vercel.app",
                    "https://gauzads-learning.vercel.app",
                    "http://localhost:3000",
                    "http://127.0.0.1:3000",
                  ]
                ).map((org) => (
                  <code
                    key={org}
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1 font-mono text-[11px]"
                  >
                    {org}
                  </code>
                ))}
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 space-y-4">
            <div className="flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-[var(--accent)]" />
              <h2 className="text-sm font-bold">Ubah Kata Sandi Admin</h2>
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
              Kamu dapat mengganti kata sandi akun Admin (<code className="font-mono">{user.email}</code>) kapan saja di sini.
            </p>

            <form onSubmit={handleChangePassword} className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                  Kata Sandi Lama
                </label>
                <input
                  type="password"
                  required
                  value={oldPw}
                  onChange={(e) => setOldPw(e.target.value)}
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs outline-none focus:border-[var(--accent)]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]">
                  Kata Sandi Baru (minimal 8 karakter)
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPw}
                  onChange={(e) => setNewPw(e.target.value)}
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-xs outline-none focus:border-[var(--accent)]"
                />
              </div>
              {pwErr && (
                <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-500">
                  {pwErr}
                </div>
              )}
              {pwMsg && (
                <div className="rounded-lg border border-[var(--accent)]/40 bg-[var(--accent)]/10 px-3 py-2 text-xs text-[var(--accent)]">
                  {pwMsg}
                </div>
              )}
              <button
                type="submit"
                disabled={pwLoading}
                className="rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white hover:opacity-95 disabled:opacity-50 cursor-pointer"
              >
                {pwLoading ? "Menyimpan..." : "Simpan Kata Sandi Baru"}
              </button>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
