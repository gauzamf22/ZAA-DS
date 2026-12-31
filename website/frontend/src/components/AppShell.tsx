"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  Bot,
  Brain,
  Cloud,
  Code2,
  Compass,
  Cpu,
  Database,
  FileText,
  Flame,
  FolderGit2,
  GraduationCap,
  HardDrive,
  Home,
  Layers,
  Loader2,
  LogIn,
  LogOut,
  Menu,
  Moon,
  Search,
  Server,
  Settings,
  ShieldCheck,
  Sun,
  Trophy,
  User,
  X,
} from "lucide-react";
import {
  AUTH_CHANGE_EVENT,
  AuthUser,
  getStoredUser,
  refreshAuthMe,
  sendTelemetry,
  signOutUser,
  touchAuthActivity,
} from "@/lib/auth-client";
import {
  BackendHealth,
  BackendPreference,
  DualBackendTrace,
  getBackendPreference,
  getCloudBackendUrl,
  getLocalBackendUrl,
  probeBackendHealth,
  setBackendPreference,
  setCloudBackendUrl,
  setLocalBackendUrl,
  traceAllBackends,
} from "@/lib/backend-client";
import { FloatingAiTutor } from "./FloatingAiTutor";
import { EngagementBar } from "./EngagementBar";
import { LanguageSwitcher } from "./LanguageSwitcher";

const NAV_GROUPS = [
  {
    label: "Utama",
    items: [
      { href: "/onboarding", label: "Panduan Alur Fitur", icon: Compass },
      { href: "/workspace", label: "Workspace & File Baru", icon: FolderGit2 },
      { href: "/dashboard", label: "Peta Progres 1 Tahun", icon: Home },
      { href: "/kurikulum", label: "Kurikulum 57 Minggu", icon: GraduationCap },
      { href: "/notebook", label: "Notebook Lab (44+)", icon: Code2 },
      { href: "/datasets", label: "Dataset Hub (35+)", icon: HardDrive },
      { href: "/sql", label: "SQL Studio & Big Data", icon: Database },
      { href: "/kasus", label: "Kompetisi & Kasus", icon: Trophy },
    ],
  },
  {
    label: "Lanjut dan Produksi",
    items: [
      { href: "/algoritma", label: "Algoritma & Arsitektur", icon: Brain },
      { href: "/bigdata", label: "Big Data & GPU Lab", icon: Flame },
      { href: "/mlops", label: "MLOps & HF Spaces", icon: Server },
      { href: "/ai-ml-mastery", label: "CV, DL & AI Maxing", icon: Layers },
    ],
  },
  {
    label: "Referensi dan AI",
    items: [
      { href: "/docs", label: "Dokumen & Diagram", icon: FileText },
      { href: "/cheatsheet", label: "Cheatsheet Warna", icon: BookOpen },
      { href: "/glosarium", label: "Glosarium Analogi", icon: BookOpen },
      { href: "/referensi", label: "100+++ Repo GitHub", icon: FolderGit2 },
      { href: "/ai-tutor", label: "AI Tutor", icon: Bot },
      { href: "/settings", label: "Pengaturan & Profil", icon: Settings },
    ],
  },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [dark, setDark] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [landingMenuOpen, setLandingMenuOpen] = useState(false);
  const [navScrolled, setNavScrolled] = useState(false);
  const [health, setHealth] = useState<BackendHealth | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQ, setSearchQ] = useState("");
  const [searchResults, setSearchResults] = useState<Array<{ title: string; url: string; excerpt: string; source_type: string }>>([]);
  const [backendModal, setBackendModal] = useState(false);
  const [backendPref, setBackendPref] = useState<BackendPreference>("auto");
  const [localInput, setLocalInput] = useState("http://localhost:8000");
  const [cloudInput, setCloudInput] = useState("");
  const [testingBackend, setTestingBackend] = useState(false);
  const [traceInfo, setTraceInfo] = useState<DualBackendTrace | null>(null);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const isStandalonePage = pathname === "/" || pathname.startsWith("/auth");

  useEffect(() => {
    const syncAuth = () => {
      setAuthUser(getStoredUser());
      setAuthReady(true);
    };
    syncAuth();
    void refreshAuthMe().then((u) => {
      setAuthUser(u);
      setAuthReady(true);
    });
    window.addEventListener(AUTH_CHANGE_EVENT, syncAuth);
    return () => window.removeEventListener(AUTH_CHANGE_EVENT, syncAuth);
  }, []);

  useEffect(() => {
    if (!isStandalonePage) return;
    const onScroll = () => setNavScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isStandalonePage]);

  // Alur wajib: Landing (/) -> Auth (/auth) -> Workspace
  useEffect(() => {
    if (!authReady) return;
    if (!isStandalonePage && !authUser) {
      router.replace(`/auth?next=${encodeURIComponent(pathname || "/workspace")}`);
    }
  }, [authReady, authUser, isStandalonePage, pathname, router]);

  // Pelacakan kunjungan & heartbeat live untuk dashboard pantauan Owner
  useEffect(() => {
    const pageLabel =
      pathname === "/"
        ? "Membuka Landing Page"
        : pathname.startsWith("/notebook")
        ? "Praktik di Notebook Lab"
        : pathname.startsWith("/kurikulum")
        ? "Belajar Kurikulum"
        : pathname.startsWith("/sql")
        ? "Latihan di SQL Studio"
        : pathname.startsWith("/workspace")
        ? "Menggunakan Workspace Pribadi"
        : pathname.startsWith("/ai-tutor")
        ? "Bertanya di AI Tutor"
        : pathname.startsWith("/algoritma")
        ? "Mempelajari Algoritma & Rumus"
        : pathname.startsWith("/kasus")
        ? "Mengerjakan Kompetisi & Kasus"
        : pathname.startsWith("/admin")
        ? "Memantau Dashboard Owner"
        : `Membuka ${pathname}`;

    // Perbarui stempel aktivitas untuk jendela sesi 7 hari bergulir
    touchAuthActivity();

    // Tunda telemetri awal agar tidak bersaing dengan LCP/font landing page
    const initTimer = setTimeout(() => {
      void sendTelemetry("page_view", pathname, pageLabel);
    }, isStandalonePage ? 1500 : 400);

    const hb = setInterval(() => {
      if (document.visibilityState === "visible") {
        touchAuthActivity();
        void sendTelemetry("heartbeat", pathname, pageLabel);
      }
    }, 35000);
    return () => {
      clearTimeout(initTimer);
      clearInterval(hb);
    };
  }, [pathname, isStandalonePage]);

  useEffect(() => {
    const saved = window.localStorage.getItem("ds_theme");
    const isDark = saved === "dark";
    setDark(isDark);
    document.documentElement.classList.toggle("dark", isDark);
    setBackendPref(getBackendPreference());
    setLocalInput(getLocalBackendUrl());
    setCloudInput(getCloudBackendUrl());

    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
      if (e.key === "Escape") {
        setSearchOpen(false);
        setBackendModal(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  // Jalankan probe backend hanya di dalam Workspace (nol request latar & nol error localhost di Landing/Auth)
  useEffect(() => {
    if (isStandalonePage) return;
    const check = () => void probeBackendHealth(6500).then(setHealth);
    check();
    const iv = setInterval(check, 30000);
    return () => clearInterval(iv);
  }, [isStandalonePage]);

  // Coba ulang otomatis tiap 3 detik saat Hugging Face Spaces sedang bangun (20 sampai 40 detik)
  useEffect(() => {
    if (health?.mode !== "waking-cloud") return;
    let attempts = 0;
    const wakeTimer = setInterval(async () => {
      attempts += 1;
      const next = await probeBackendHealth(6000);
      setHealth(next);
      if (next.ok || attempts >= 22) {
        clearInterval(wakeTimer);
      }
    }, 3000);
    return () => clearInterval(wakeTimer);
  }, [health?.mode]);

  useEffect(() => {
    if (!searchQ.trim()) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(searchQ)}&limit=8`);
        if (res.ok) {
          const data = await res.json();
          setSearchResults(data.results || []);
        }
      } catch {
        // abaikan
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [searchQ]);

  const runLiveTrace = async () => {
    setTestingBackend(true);
    const tr = await traceAllBackends();
    const h = await probeBackendHealth(6500);
    setTraceInfo(tr);
    setHealth(h);
    setTestingBackend(false);
  };

  useEffect(() => {
    if (backendModal) {
      void runLiveTrace();
    }
  }, [backendModal]);

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    window.localStorage.setItem("ds_theme", next ? "dark" : "light");
  };

  const handleSignOut = () => {
    signOutUser();
    setAuthUser(null);
    setSidebarOpen(false);
    router.push("/");
  };

  if (isStandalonePage) {
    const publicLinks = [
      { href: "/#cara-pakai", label: "Cara Pakai" },
      { href: "/#fitur", label: "Fitur" },
      { href: "/#kurikulum-singkat", label: "Kurikulum" },
    ];

    return (
      <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
        {/* Navbar Publik Warna Bersih Asli, Transparan Frosted Glass Saat Di-Scroll, & 100% Responsif Mobile */}
        <header
          className={`fixed left-1/2 z-50 -translate-x-1/2 text-[var(--text-primary)] transition-[width,top,border-radius,box-shadow,background-color] duration-500 ease-in-out ${
            navScrolled
              ? "top-3 w-[min(94%,68rem)] rounded-2xl border border-[var(--border-subtle)]/80 bg-[var(--bg-surface)]/68 shadow-lg backdrop-blur-xl"
              : "top-0 w-full rounded-none border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 shadow-none backdrop-blur-md"
          }`}
        >
          <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-3 sm:h-[74px] sm:gap-3 sm:px-6">
            <Link href="/" className="flex min-w-0 shrink-0 items-center gap-2 sm:gap-2.5" onClick={() => setLandingMenuOpen(false)}>
              <img src="/logo-zaads.svg?v=2" alt="ZAA'DS Logo" width={40} height={40} className="h-8 w-8 shrink-0 rounded-lg sm:h-10 sm:w-10" />
              <div className="leading-tight">
                <p className="text-sm font-extrabold tracking-tight text-[var(--text-primary)] sm:text-lg">ZAA&apos;DS</p>
                <p className="hidden text-[11px] font-medium text-[var(--text-secondary)] lg:block">From Beginner to Advanced</p>
              </div>
            </Link>

            <nav className="hidden items-center gap-7 text-sm font-semibold text-[var(--text-secondary)] md:flex lg:gap-9 lg:text-[15px]">
              {publicLinks.map((lnk) => (
                <Link
                  key={lnk.href}
                  href={lnk.href}
                  className="group relative py-1.5 transition-colors hover:text-[var(--text-primary)]"
                >
                  <span>{lnk.label}</span>
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-0.5 left-0 h-[2.5px] w-full origin-center scale-x-0 rounded-full bg-[var(--accent)] transition-transform duration-300 ease-out group-hover:scale-x-100"
                  />
                </Link>
              ))}
              <a
                href="https://github.com/gauzamf22/ZAA-DS"
                target="_blank"
                rel="noreferrer"
                className="group relative py-1.5 transition-colors hover:text-[var(--text-primary)]"
              >
                <span>GitHub</span>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-0.5 left-0 h-[2.5px] w-full origin-center scale-x-0 rounded-full bg-[var(--accent)] transition-transform duration-300 ease-out group-hover:scale-x-100"
                />
              </a>
            </nav>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
              {authUser ? (
                <>
                  <Link
                    href="/workspace"
                    className="zaa-sheen-btn inline-flex h-8 items-center gap-1.5 rounded-lg bg-[var(--accent)] px-2.5 text-xs font-semibold text-white shadow-xs transition hover:opacity-95 sm:h-10 sm:gap-2 sm:px-4 sm:text-sm"
                  >
                    <FolderGit2 className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                    <span>Workspace</span>
                  </Link>
                  {authUser.role === "owner" && (
                    <Link
                      href="/admin"
                      className="hidden h-9 w-9 items-center justify-center rounded-lg border border-[var(--accent)]/40 bg-[var(--accent)]/10 text-[var(--accent)] hover:bg-[var(--accent)]/20 sm:inline-flex sm:h-10 sm:w-10"
                      title="Pantauan Live Owner (/admin)"
                    >
                      <ShieldCheck className="h-4 w-4" />
                    </Link>
                  )}
                  <Link
                    href="/settings"
                    className="hidden h-10 items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm font-semibold hover:border-[var(--accent)] md:inline-flex"
                    title={`Pengaturan Profil: ${authUser.name} (${authUser.email})`}
                  >
                    {authUser.avatar_data ? (
                      <img src={authUser.avatar_data} alt={authUser.name} className="h-5 w-5 rounded-full object-cover" />
                    ) : (
                      <User className="h-4 w-4 text-[var(--accent)]" />
                    )}
                    <span className="max-w-[100px] truncate">{authUser.name.split(" ")[0]}</span>
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    href="/auth"
                    className="inline-flex h-8 items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs font-semibold transition hover:border-[var(--accent)] sm:h-10 sm:px-4 sm:text-sm"
                  >
                    <span>Masuk</span>
                  </Link>
                  <Link
                    href="/auth?mode=signup"
                    className="zaa-sheen-btn hidden h-10 items-center rounded-lg bg-[var(--accent)] px-4 text-sm font-semibold text-white transition hover:opacity-95 sm:inline-flex"
                  >
                    <span>Daftar</span>
                  </Link>
                </>
              )}

              <LanguageSwitcher compact />

              <button
                type="button"
                onClick={toggleTheme}
                title="Ganti tema terang atau gelap"
                className="hidden h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--accent)] sm:inline-flex sm:h-10 sm:w-10 cursor-pointer"
              >
                {dark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-[var(--text-secondary)]" />}
              </button>

              <button
                type="button"
                aria-label="Menu navigasi landing"
                onClick={() => setLandingMenuOpen((v) => !v)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--accent)] md:hidden cursor-pointer"
              >
                {landingMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {landingMenuOpen && (
            <div className="rounded-b-2xl border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 px-4 py-3 backdrop-blur-xl md:hidden">
              <div className="flex flex-col gap-1">
                {publicLinks
                  .filter((lnk) => lnk.href !== "/#tentang")
                  .map((lnk) => (
                    <Link
                      key={lnk.href}
                      href={lnk.href}
                      onClick={() => setLandingMenuOpen(false)}
                      className="rounded-lg px-3 py-2 text-sm font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--accent)]"
                    >
                      {lnk.label}
                    </Link>
                  ))}
                <a
                  href="https://github.com/gauzamf22/ZAA-DS"
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => setLandingMenuOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--accent)]"
                >
                  GitHub Repository
                </a>
                {authUser && (
                  <Link
                    href="/settings"
                    onClick={() => setLandingMenuOpen(false)}
                    className="rounded-lg px-3 py-2 text-sm font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--accent)]"
                  >
                    Pengaturan Profil ({authUser.name.split(" ")[0]})
                  </Link>
                )}
                {authUser?.role === "owner" && (
                  <Link
                    href="/admin"
                    onClick={() => setLandingMenuOpen(false)}
                    className="rounded-lg px-3 py-2 text-sm font-semibold text-[var(--accent)] hover:bg-[var(--bg-subtle)]"
                  >
                    Panel Admin (/admin)
                  </Link>
                )}
                <div className="mt-1 flex items-center justify-between border-t border-[var(--border-subtle)] pt-2">
                  <span className="text-xs text-[var(--text-secondary)]">Tema Tampilan</span>
                  <button
                    type="button"
                    onClick={toggleTheme}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-semibold cursor-pointer"
                  >
                    {dark ? <Sun className="h-3.5 w-3.5 text-amber-400" /> : <Moon className="h-3.5 w-3.5 text-[var(--text-secondary)]" />}
                    <span>{dark ? "Mode Terang" : "Mode Gelap"}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </header>

        <main className="mx-auto w-full min-w-0 max-w-6xl flex-1 overflow-x-clip px-4 pb-6 pt-20 sm:px-6 sm:pb-10 sm:pt-28">
          {children}
        </main>

        <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/70">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-5 text-xs text-[var(--text-secondary)] sm:px-6">
            <div className="flex items-center gap-2">
              <img src="/logo-zaads.svg?v=2" alt="ZAA'DS" width={20} height={20} loading="lazy" className="h-5 w-5 rounded" />
              <span className="font-semibold text-[var(--text-primary)]">ZAA&apos;DS</span>
              <span>· Open Source MIT · From Beginner to Advanced</span>
            </div>
            <div className="flex items-center gap-4">
              <Link href={authUser ? "/workspace" : "/auth"} className="hover:text-[var(--accent)]">
                {authUser ? "Workspace" : "Masuk / Daftar"}
              </Link>
              <Link href="/#fitur" className="hover:text-[var(--accent)]">
                Fitur
              </Link>
              <Link href="/#kurikulum-singkat" className="hover:text-[var(--accent)]">
                Kurikulum
              </Link>
              <a
                href="https://github.com/gauzamf22/ZAA-DS"
                target="_blank"
                rel="noreferrer"
                className="hover:text-[var(--accent)]"
              >
                GitHub
              </a>
              <LanguageSwitcher compact />
            </div>
          </div>
        </footer>
      </div>
    );
  }

  // Gerbang autentikasi Workspace: pengguna belum login diarahkan ke /auth terlebih dahulu
  if (!authReady || !authUser) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg-canvas)] px-4 text-[var(--text-primary)]">
        <div className="w-full max-w-sm rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-center shadow-sm">
          <img src="/logo-zaads.svg?v=2" alt="ZAA'DS" className="mx-auto h-11 w-11 rounded-xl" />
          <h1 className="mt-3 text-base font-extrabold tracking-tight">
            {!authReady ? "Memeriksa Sesi Akun ZAA'DS..." : "Masuk Terlebih Dahulu"}
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
            {!authReady
              ? "Mohon tunggu sebentar, sedang memuat akses Workspace pribadimu."
              : "Silakan masuk atau daftar akun gratis untuk membuka Workspace, Notebook, SQL Studio, dan AI Tutor ZAA'DS."}
          </p>
          <div className="mt-5 flex flex-col gap-2">
            <Link
              href={`/auth?next=${encodeURIComponent(pathname || "/workspace")}`}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2.5 text-xs font-semibold text-white hover:opacity-95"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Masuk / Daftar Akun</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/"
              className="inline-flex items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2 text-xs font-semibold text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
            >
              Kembali ke Landing Page
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Sidebar Desktop */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 self-start border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] lg:flex lg:flex-col">
        <Link href="/" className="flex h-16 items-center gap-2.5 border-b border-[var(--border-subtle)] px-4 transition hover:bg-[var(--bg-subtle)]/50" title="Kembali ke Landing Page ZAA'DS">
          <img src="/logo-zaads.svg?v=2" alt="ZAA'DS Logo" className="h-9 w-9 shrink-0 rounded-lg" />
          <div className="leading-tight">
            <p className="text-base font-extrabold tracking-tight">ZAA&apos;DS</p>
            <p className="text-[11px] text-[var(--text-secondary)]">From Beginner to Advanced</p>
          </div>
        </Link>
        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
          {NAV_GROUPS.map((g) => (
            <div key={g.label}>
              <p className="mb-1.5 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                {g.label}
              </p>
              <div className="space-y-0.5">
                {g.items.map((item) => {
                  const Icon = item.icon;
                  const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition ${
                        active
                          ? "bg-[var(--accent)]/12 text-[var(--accent)] font-semibold"
                          : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
          {authUser?.role === "owner" && (
            <div>
              <p className="mb-1.5 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--accent)]">
                Admin
              </p>
              <Link
                href="/admin"
                className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition ${
                  pathname.startsWith("/admin")
                    ? "bg-[var(--accent)]/12 text-[var(--accent)] font-semibold"
                    : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                }`}
              >
                <ShieldCheck className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                <span className="truncate">Panel Admin & User</span>
              </Link>
            </div>
          )}
        </nav>
        <div className="border-t border-[var(--border-subtle)] p-3">
          <div className="flex items-center justify-between gap-2 rounded-lg bg-[var(--bg-canvas)] px-2.5 py-2">
            <Link href="/settings" className="flex min-w-0 flex-1 items-center gap-2" title="Pengaturan Profil & Kata Sandi">
              {authUser.avatar_data ? (
                <img src={authUser.avatar_data} alt={authUser.name} className="h-7 w-7 shrink-0 rounded-full object-cover" />
              ) : (
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--accent)]/15 font-mono text-[11px] font-bold text-[var(--accent)]">
                  {authUser.name.slice(0, 1).toUpperCase()}
                </span>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-[var(--text-primary)]">{authUser.name}</p>
                <p className="truncate font-mono text-[10px] text-[var(--text-secondary)]">{authUser.email}</p>
              </div>
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              title="Keluar dan kembali ke Landing Page"
              className="rounded-md p-1.5 text-[var(--text-secondary)] transition hover:bg-red-500/10 hover:text-red-500 cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-10 flex w-72 flex-col bg-[var(--bg-surface)]">
            <div className="flex h-14 items-center justify-between border-b border-[var(--border-subtle)] px-4">
              <Link href="/" onClick={() => setSidebarOpen(false)} className="flex items-center gap-2">
                <img src="/logo-zaads.svg?v=2" alt="ZAA'DS Logo" className="h-7 w-7 rounded-md" />
                <span className="font-extrabold tracking-tight">ZAA&apos;DS</span>
              </Link>
              <button type="button" onClick={() => setSidebarOpen(false)} className="p-1">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-4 overflow-y-auto p-3">
              {NAV_GROUPS.map((g) => (
                <div key={g.label}>
                  <p className="mb-1 px-2 text-[11px] font-semibold uppercase text-[var(--text-secondary)]">{g.label}</p>
                  {g.items.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setSidebarOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                      >
                        <Icon className="h-4 w-4" />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              ))}
              {authUser?.role === "owner" && (
                <div>
                  <p className="mb-1 px-2 text-[11px] font-semibold uppercase text-[var(--accent)]">Admin</p>
                  <Link
                    href="/admin"
                    onClick={() => setSidebarOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-semibold text-[var(--accent)] hover:bg-[var(--bg-subtle)]"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    <span>Panel Admin & User</span>
                  </Link>
                </div>
              )}
            </nav>
            <div className="border-t border-[var(--border-subtle)] p-3">
              <div className="flex items-center justify-between gap-2 rounded-lg bg-[var(--bg-canvas)] px-2.5 py-2">
                <Link href="/settings" onClick={() => setSidebarOpen(false)} className="flex min-w-0 flex-1 items-center gap-2">
                  {authUser.avatar_data ? (
                    <img src={authUser.avatar_data} alt={authUser.name} className="h-7 w-7 shrink-0 rounded-full object-cover" />
                  ) : (
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--accent)]/15 font-mono text-[11px] font-bold text-[var(--accent)]">
                      {authUser.name.slice(0, 1).toUpperCase()}
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-[var(--text-primary)]">{authUser.name}</p>
                    <p className="truncate font-mono text-[10px] text-[var(--text-secondary)]">{authUser.email}</p>
                  </div>
                </Link>
                <button
                  type="button"
                  onClick={handleSignOut}
                  title="Keluar dan kembali ke Landing Page"
                  className="rounded-md p-1.5 text-[var(--text-secondary)] transition hover:bg-red-500/10 hover:text-red-500 cursor-pointer"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-1.5 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/75 px-2.5 backdrop-blur-xl sm:h-16 sm:gap-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              aria-label="Buka menu navigasi"
              onClick={() => setSidebarOpen(true)}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--accent)] sm:h-9 sm:w-9 lg:hidden cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex h-8 items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs text-[var(--text-secondary)] hover:border-[var(--accent)] sm:h-10 sm:px-3.5 sm:text-sm cursor-pointer"
            >
              <Search className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
              <span className="hidden md:inline">Cari materi, notebook, SQL, atau algoritma...</span>
              <kbd className="hidden rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono text-[10px] sm:inline">
                Ctrl K
              </kbd>
            </button>
          </div>

          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            {/* Status Accelerator / Backend Hibrida */}
            <button
              type="button"
              onClick={() => setBackendModal(true)}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs hover:border-[var(--accent)] sm:h-10 sm:gap-2 sm:px-3 cursor-pointer"
              title="Prioritas Otomatis: 1. Railway Cloud -> 2. Docker Lokal -> 3. Browser WASM (selalu standby ON)"
            >
              <span
                className={`h-2 w-2 shrink-0 rounded-full ${
                  !health
                    ? "animate-pulse bg-sky-400"
                    : health.mode === "fastapi-cloud"
                    ? "bg-emerald-500"
                    : health.mode === "fastapi-local"
                    ? "bg-[var(--accent)]"
                    : health.mode === "waking-cloud"
                    ? "animate-pulse bg-sky-400"
                    : "bg-amber-500"
                }`}
              />
              {!health || health.mode === "waking-cloud" ? (
                <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-sky-500 sm:h-4 sm:w-4" />
              ) : health.mode === "fastapi-cloud" ? (
                <Cloud className="h-3.5 w-3.5 shrink-0 text-emerald-500 sm:h-4 sm:w-4" />
              ) : (
                <Cpu className="h-3.5 w-3.5 shrink-0 text-[var(--accent)] sm:h-4 sm:w-4" />
              )}
              <span className="hidden max-w-[205px] truncate font-mono text-xs font-medium sm:inline md:max-w-none">
                {!health
                  ? "CLOUD · Menghubungkan..."
                  : health.mode === "fastapi-cloud"
                  ? `CLOUD · ${/railway\.app/i.test(health.backendUrl) ? "Railway" : /onrender\.com/i.test(health.backendUrl) ? "Render" : "Server"} (${health.latencyMs ?? 0} ms) · WASM On`
                  : health.mode === "fastapi-local"
                  ? health.gpu?.available
                    ? `LOKAL · ${health.gpu.name.replace("NVIDIA GeForce ", "")} (${health.latencyMs ?? 1} ms)`
                    : `LOKAL · Docker Aktif (${health.latencyMs ?? 1} ms)`
                  : health.mode === "waking-cloud"
                  ? "CLOUD · Bangun... (WASM On)"
                  : "WASM · Browser Aktif"}
              </span>
            </button>

            {authUser ? (
              <div className="flex items-center gap-1.5 sm:gap-2">
                <Link
                  href="/workspace"
                  className="hidden h-10 items-center gap-2 rounded-lg bg-[var(--accent)] px-3.5 text-sm font-semibold text-white transition hover:opacity-90 md:inline-flex"
                  title="Masuk langsung ke Workspace pribadi"
                >
                  <FolderGit2 className="h-4 w-4 shrink-0" />
                  <span>Workspace</span>
                </Link>
                {authUser.role === "owner" && (
                  <Link
                    href="/admin"
                    className="hidden h-9 w-9 items-center justify-center rounded-lg border border-[var(--accent)]/40 bg-[var(--accent)]/10 text-[var(--accent)] hover:bg-[var(--accent)]/20 sm:inline-flex sm:h-10 sm:w-10"
                    title="Pantauan Live Owner (/admin)"
                  >
                    <ShieldCheck className="h-4 w-4" />
                  </Link>
                )}
                <Link
                  href="/settings"
                  className="hidden h-10 items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm font-semibold hover:border-[var(--accent)] xl:inline-flex"
                  title={`Pengaturan Profil: ${authUser.name} (${authUser.email})`}
                >
                  {authUser.avatar_data ? (
                    <img src={authUser.avatar_data} alt={authUser.name} className="h-5 w-5 rounded-full object-cover" />
                  ) : (
                    <User className="h-4 w-4 text-[var(--accent)]" />
                  )}
                  <span className="max-w-[100px] truncate">{authUser.name.split(" ")[0]}</span>
                </Link>
              </div>
            ) : (
              <Link
                href="/auth"
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 text-xs font-semibold hover:border-[var(--accent)] sm:h-10 sm:text-sm"
                title="Masuk atau Daftar Akun ZAA'DS"
              >
                <User className="h-4 w-4 text-[var(--accent)]" />
                <span>Masuk</span>
              </Link>
            )}

            <EngagementBar userId={authUser?.id} isAdmin={authUser?.role === "owner"} />
            <LanguageSwitcher compact />

            <button
              type="button"
              onClick={toggleTheme}
              title="Ganti tema terang atau gelap"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:border-[var(--accent)] sm:h-10 sm:w-10 cursor-pointer"
            >
              {dark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-[var(--text-secondary)]" />}
            </button>
          </div>
        </header>

        <main className="mx-auto w-full min-w-0 max-w-[1440px] flex-1 overflow-x-clip px-3 py-5 sm:px-6 sm:py-6">{children}</main>
      </div>

      {/* Floating AI Tutor Live Chat Bubble di Pojok Kanan Bawah (Aktif di Semua Halaman Workspace) */}
      <FloatingAiTutor />

      {/* Modal Pencarian Global */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-4 pt-20" onClick={() => setSearchOpen(false)}>
          <div
            className="w-full max-w-xl overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 border-b border-[var(--border-subtle)] px-3.5 py-2.5">
              <Search className="h-4 w-4 text-[var(--text-secondary)]" />
              <input
                autoFocus
                type="text"
                value={searchQ}
                onChange={(e) => setSearchQ(e.target.value)}
                placeholder="Ketik kata kunci (contoh: leakage, window function, xgboost, lora, psi)..."
                className="flex-1 bg-transparent text-sm outline-none"
              />
              <button type="button" onClick={() => setSearchOpen(false)} className="text-xs text-[var(--text-secondary)]">
                ESC
              </button>
            </div>
            <div className="max-h-96 overflow-y-auto p-2">
              {searchResults.length === 0 ? (
                <p className="p-4 text-center text-xs text-[var(--text-secondary)]">
                  {searchQ.trim() ? "Tidak ditemukan hasil cocok." : "Mulai mengetik untuk mencari di seluruh 57 pertemuan, 35 notebook, 30 dokumen, dan SQL."}
                </p>
              ) : (
                searchResults.map((r, i) => (
                  <Link
                    key={i}
                    href={r.url}
                    onClick={() => setSearchOpen(false)}
                    className="block rounded-lg p-2.5 hover:bg-[var(--bg-subtle)]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[var(--accent)]">{r.title}</span>
                      <span className="rounded bg-[var(--bg-subtle)] px-1.5 py-0.5 font-mono text-[10px] uppercase">
                        {r.source_type}
                      </span>
                    </div>
                    <p className="mt-0.5 line-clamp-2 text-xs text-[var(--text-secondary)]">{r.excerpt}</p>
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal Koneksi Backend Hibrida (Docker Lokal & Hugging Face Spaces Cloud) */}
      {backendModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setBackendModal(false)}>
          <div
            className="w-full max-w-lg rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-bold">Koneksi Server Cloud Railway, Docker Lokal & Browser WASM</h3>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
              Pada mode Otomatis, web mengutamakan Klaster Cloud Railway terlebih dahulu, lalu Docker Lokal (GPU RTX 4050) jika Railway sedang offline, dan baru beralih ke Browser WASM jika keduanya mati. Browser WASM tetap standby ON setiap saat sebagai cadangan instan.
            </p>

            <div className="mt-3 grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: "auto", label: "Otomatis" },
                  { id: "local", label: "Docker Lokal" },
                  { id: "cloud", label: "Server Cloud" },
                ] as Array<{ id: BackendPreference; label: string }>
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setBackendPref(opt.id)}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold cursor-pointer transition ${
                    backendPref === opt.id
                      ? "border-[var(--accent)] bg-[var(--accent)]/12 text-[var(--accent)]"
                      : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="mt-3 space-y-2.5">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[var(--text-secondary)]">
                  URL Docker Lokal (saat Docker Desktop menyala manual)
                </label>
                <input
                  type="text"
                  value={localInput}
                  onChange={(e) => setLocalInput(e.target.value)}
                  placeholder="http://localhost:8000"
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 font-mono text-xs outline-none focus:border-[var(--accent)]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-[var(--text-secondary)]">
                  URL Backend Cloud (Railway / Render, aktif otomatis saat Docker mati)
                </label>
                <input
                  type="text"
                  value={cloudInput}
                  onChange={(e) => setCloudInput(e.target.value)}
                  placeholder="https://ds-backend-production-ea4091cb.up.railway.app"
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 font-mono text-xs outline-none focus:border-[var(--accent)]"
                />
              </div>
            </div>

            {traceInfo && (
              <div className="mt-3 space-y-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-[11px]">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[var(--text-primary)]">Trace Koneksi Real Time</span>
                  <span className="font-mono text-[10px] text-[var(--text-secondary)]">Cek: {traceInfo.checkedAt}</span>
                </div>
                {[traceInfo.cloud, traceInfo.local, traceInfo.wasm].map((item) => (
                  <div key={item.label} className="flex items-start justify-between gap-2 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5">
                    <div className="min-w-0">
                      <p className="font-semibold text-[var(--text-primary)]">{item.label}</p>
                      <p className="truncate font-mono text-[10px] text-[var(--text-secondary)]">{item.url}</p>
                      <p className="text-[10px] text-[var(--text-secondary)]">{item.detail}</p>
                    </div>
                    <span
                      className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                        item.status === "online"
                          ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                          : item.status === "standby"
                          ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                          : item.status === "waking"
                          ? "bg-sky-500/15 text-sky-600 dark:text-sky-400"
                          : "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                      }`}
                    >
                      {item.status === "online"
                        ? `ONLINE ${item.latencyMs} ms`
                        : item.status === "standby"
                        ? "SELALU ON"
                        : item.status === "waking"
                        ? "BANGUN..."
                        : item.status === "unconfigured"
                        ? "BELUM DISET"
                        : "OFFLINE"}
                    </span>
                  </div>
                ))}
                <div className="pt-0.5 text-[10px] text-[var(--text-secondary)]">
                  Jalur aktif sekarang: <strong className="font-mono text-[var(--accent)]">{traceInfo.activeMode}</strong> ({traceInfo.activeUrl})
                </div>
              </div>
            )}

            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                disabled={testingBackend}
                onClick={() => void runLiveTrace()}
                className="rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium cursor-pointer disabled:opacity-60"
              >
                {testingBackend ? "Melacak..." : "Trace Ulang"}
              </button>
              <button
                type="button"
                onClick={() => setBackendModal(false)}
                className="rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-medium cursor-pointer"
              >
                Tutup
              </button>
              <button
                type="button"
                disabled={testingBackend}
                onClick={async () => {
                  setTestingBackend(true);
                  setBackendPreference(backendPref);
                  setLocalBackendUrl(localInput);
                  setCloudBackendUrl(cloudInput);
                  const tr = await traceAllBackends();
                  const res = await probeBackendHealth(6500);
                  setTraceInfo(tr);
                  setHealth(res);
                  setTestingBackend(false);
                }}
                className="rounded-lg bg-[var(--accent)] px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer disabled:opacity-60"
              >
                {testingBackend ? "Menguji..." : "Simpan dan Uji"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
