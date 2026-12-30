"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  Brain,
  CheckCircle2,
  ChevronDown,
  Code2,
  Cpu,
  Database,
  FolderGit2,
  GraduationCap,
  Layers,
  LogIn,
  Server,
  ShieldCheck,
  Sparkles,
  Terminal,
  Trophy,
  UserPlus,
} from "lucide-react";
import { AUTH_CHANGE_EVENT, AuthUser, getStoredUser } from "@/lib/auth-client";
import { PowerShellThreeHero } from "./PowerShellThreeHero";

interface LandingStats {
  meetings: number;
  notebooks: number;
  datasets: number;
  sqlChallenges: number;
  algorithms: number;
  quizzes: number;
}

const VALUE_HIGHLIGHTS = [
  {
    title: "Kurikulum 57 Minggu Terstruktur",
    desc: "Urutan belajar dari nol (Python, Pandas, SQL) sampai Tabular DL, Pengolahan Citra Digital, Computer Vision, PyTorch, dan LLM.",
    icon: GraduationCap,
  },
  {
    title: "Langsung Praktik di Browser & GPU",
    desc: "Jalankan 38 notebook .ipynb dan 30 auto grader SQL langsung lewat klaster Cloud 2 Node, Docker lokal RTX, atau cadangan Browser WASM.",
    icon: Cpu,
  },
  {
    title: "Akun Privat & AI Tutor 5 Lapis",
    desc: "Setiap pengguna menyimpan riwayat chat AI, file proyek Workspace, dan skor 470 soal kuis secara terpisah dan aman.",
    icon: ShieldCheck,
  },
];

const USAGE_STEPS = [
  {
    id: "step-1",
    num: "01",
    title: "Daftar / Masuk Akun",
    short: "Buat akun gratis agar progres belajar, kuis, dan riwayat chat tersimpan khusus milikmu.",
    detail:
      "Klik tombol Daftar Gratis atau Masuk di navbar atas. Begitu kamu login, navbar otomatis berubah menjadi tombol Workspace untuk masuk ke ruang belajar pribadimu.",
    targetPath: "/auth?mode=signup",
    ctaLoggedOut: "Daftar Akun Gratis",
    ctaLoggedIn: "Kelola Akun Aktif",
    icon: LogIn,
  },
  {
    id: "step-2",
    num: "02",
    title: "Buka Workspace & File Baru",
    short: "Buat folder proyek baru, pilih template .ipynb, atau jalankan 38 notebook siap pakai.",
    detail:
      "Di dalam Workspace, kamu dapat membuat direktori baru, membuat notebook .ipynb dari 5 template (ML, EDA, PCD, DL PyTorch, Kosong), serta menjalankan kode Python secara interaktif.",
    targetPath: "/workspace",
    ctaLoggedOut: "Masuk untuk Buka Workspace",
    ctaLoggedIn: "Buka Workspace",
    icon: FolderGit2,
  },
  {
    id: "step-3",
    num: "03",
    title: "Ikuti Kurikulum 57 Minggu",
    short: "Pelajari materi 4 lapis, lengkapi checklist, dan jawab 5 kuis koreksi langsung.",
    detail:
      "Mulai dari Minggu 01 dan lanjut bertahap. Tiap pertemuan dilengkapi definisi, analogi, fungsi, contoh sintaks, serta kuis pilihan ganda berpenanda hijau atau merah lengkap dengan pembahasan.",
    targetPath: "/kurikulum",
    ctaLoggedOut: "Masuk untuk Lihat Kurikulum",
    ctaLoggedIn: "Buka Kurikulum 57 Minggu",
    icon: GraduationCap,
  },
  {
    id: "step-4",
    num: "04",
    title: "Latihan SQL, Rumus, & Lomba",
    short: "Auto grader SQLite/DuckDB, peta rumus KaTeX ke Python, dan Leaderboard CSV instan.",
    detail:
      "Kerjakan 30 tantangan SQL berpenilaian otomatis, pahami hubungan rumus statistika ke sintaks Python di halaman Algoritma, lalu evaluasi prediksi CSV di Arena Lomba di bawah 5 milidetik.",
    targetPath: "/sql",
    ctaLoggedOut: "Masuk untuk Latihan SQL",
    ctaLoggedIn: "Buka SQL Studio",
    icon: Database,
  },
  {
    id: "step-5",
    num: "05",
    title: "Tanya AI Tutor & Bot WA",
    short: "Router AI gratis 5 lapis anti macet dengan histori sesi chat yang tersimpan rapi.",
    detail:
      "Saat menemui error kode atau butuh penjelasan konsep, gunakan AI Tutor (Mode Guide, Tulis Kode, atau Debug Error). Setiap sesi percakapan dinamai otomatis dan tetap tersimpan saat kamu kembali.",
    targetPath: "/ai-tutor",
    ctaLoggedOut: "Masuk untuk Tanya AI Tutor",
    ctaLoggedIn: "Buka AI Tutor",
    icon: Bot,
  },
];

type ModuleCategory = "semua" | "workspace" | "tabular" | "cvdl" | "aimlops";

const CATEGORY_TABS: Array<{ id: ModuleCategory; label: string }> = [
  { id: "semua", label: "Semua Modul" },
  { id: "workspace", label: "Workspace & SQL" },
  { id: "tabular", label: "ML & Tabular" },
  { id: "cvdl", label: "PCD, CV & DL" },
  { id: "aimlops", label: "AI, MLOps & Lomba" },
];

const ROADMAP_PHASES = [
  {
    id: "fase-1",
    phase: "Fase 01",
    weeks: "Minggu 01 s.d. 14",
    title: "Fondasi Python, EDA, & SQL",
    desc: "Sintaks Python inti, NumPy, Pandas, visualisasi Matplotlib/Seaborn, pembersihan data, serta SQLite & DuckDB SQL Studio.",
    badge: "Pemula",
    highlights: [
      "M01 s.d. M04: Python dasar, struktur data, NumPy, dan manipulasi Pandas",
      "M05 s.d. M09: EDA visual, distribusi, outlier, dan pembersihan dataset nyata",
      "M10 s.d. M14: SQLite, Join, Window Function, CTE, dan 30 auto grader SQL",
    ],
  },
  {
    id: "fase-2",
    phase: "Fase 02",
    weeks: "Minggu 15 s.d. 30",
    title: "Statistika, ML Klasik, & Tabular",
    desc: "Persamaan statistika ke Python, Scikit Learn, XGBoost, LightGBM, CatBoost, Optuna, SHAP, OOF Target Encoding, dan Tabular DL.",
    badge: "Menengah",
    highlights: [
      "M15 s.d. M19: Probabilitas, uji hipotesis, regresi, klasifikasi, dan metrik bisnis",
      "M20 s.d. M25: Feature engineering, Cross Validation anti bocor, dan imbalanced data",
      "M26 s.d. M30: XGBoost, LightGBM, CatBoost, Optuna, SHAP, serta Tabular Deep Learning",
    ],
  },
  {
    id: "fase-3",
    phase: "Fase 03",
    weeks: "Minggu 31 s.d. 44",
    title: "Big Data, Arena Lomba, & MLOps",
    desc: "Polars, Parquet, DuckDB jutaan baris, akselerasi GPU RTX, simulasi lomba tabular, kemasan FastAPI/Docker, dan HF Spaces.",
    badge: "Mahir",
    highlights: [
      "M31 s.d. M35: Polars vs Pandas, format Parquet, DuckDB OLAP jutaan baris",
      "M36 s.d. M39: Simulasi lomba DS, ensembling OOF, dan evaluasi CSV leaderboard",
      "M40 s.d. M44: Kemasan ONNX/Joblib, FastAPI, Docker, CI/CD, Drift PSI, dan HF Spaces",
    ],
  },
  {
    id: "fase-4",
    phase: "Fase 04",
    weeks: "Minggu 45 s.d. 57",
    title: "PCD, Computer Vision, DL, & LLM",
    desc: "Akuisisi citra, CLAHE/Canny/HOG, PyTorch CNN & Transfer Learning, Transformer, RAG, Fine Tuning LoRA, hingga AI Agents.",
    badge: "Full Maxing",
    highlights: [
      "M45 s.d. M48: Pengolahan Citra Digital (akuisisi, histogram, filter, Canny, morfologi)",
      "M49 s.d. M52: PyTorch Tensor, Autograd, CNN, ResNet/ViT, dan segmentasi citra",
      "M53 s.d. M57: NLP Transformer, Embeddings, RAG, Fine Tuning LoRA, dan AI Agents",
    ],
  },
];

const FAQ_ITEMS = [
  {
    q: "Apakah ZAA'DS sepenuhnya gratis dan open source?",
    a: "Ya, seluruh kurikulum 57 minggu, 38 notebook, 21 dataset, 30 auto grader SQL, 470 kuis, dan AI Tutor gratis bisa dipakai penuh tanpa biaya langganan. Kode sumbernya juga terbuka dengan lisensi MIT di GitHub.",
  },
  {
    q: "Kenapa perlu daftar atau masuk akun dulu sebelum masuk Workspace?",
    a: "Supaya progres belajar mingguan, skor kuis, file folder proyek di Workspace, serta riwayat sesi chat AI Tutor tersimpan terpisah khusus untuk akunmu sendiri dan tidak tercampur dengan pengguna lain.",
  },
  {
    q: "Apakah saya harus install Docker atau punya GPU untuk mulai belajar?",
    a: "Tidak wajib. Saat kamu masuk Workspace, web otomatis tersambung ke klaster Cloud Backend 2 Node (Round Robin) dan memiliki cadangan Pyodide Browser WASM. Jika kamu punya laptop berGPU RTX, kamu juga bisa menyalakan Docker lokal kapan saja.",
  },
  {
    q: "Bagaimana jika server AI gratis sedang padat atau terkena batas laju?",
    a: "ZAA'DS memakai router AI 5 lapis yang langsung melakukan rotasi otomatis antar puluhan model gratis dan cadangan lintas server tanpa jeda panjang, ditambah sintetis rujukan materi lokal agar jawaban tetap muncul.",
  },
  {
    q: "Apakah saya bisa membuat notebook dan folder proyek sendiri di dalam web?",
    a: "Bisa. Setelah masuk ke Workspace, buka menu Workspace & File Baru untuk membuat folder proyek baru, membuat notebook .ipynb dari 5 template siap pakai, dan langsung menjalankan kodenya.",
  },
];

export function LandingInteractive({ stats }: { stats: LandingStats }) {
  const [activeStepId, setActiveStepId] = useState(USAGE_STEPS[0].id);
  const [activeCategory, setActiveCategory] = useState<ModuleCategory>("semua");
  const [activePhaseId, setActivePhaseId] = useState(ROADMAP_PHASES[0].id);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    const sync = () => setAuthUser(getStoredUser());
    sync();
    window.addEventListener(AUTH_CHANGE_EVENT, sync);
    return () => window.removeEventListener(AUTH_CHANGE_EVENT, sync);
  }, []);

  // Scroll reveal halus untuk setiap bagian landing page
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>(".zaa-reveal"));
    if (typeof IntersectionObserver === "undefined") {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const resolveHref = (targetPath: string) => {
    if (targetPath.startsWith("/auth")) return targetPath;
    if (authUser) return targetPath;
    return `/auth?next=${encodeURIComponent(targetPath)}`;
  };

  const activeStep = USAGE_STEPS.find((s) => s.id === activeStepId) || USAGE_STEPS[0];
  const ActiveIcon = activeStep.icon;
  const activePhase = ROADMAP_PHASES.find((p) => p.id === activePhaseId) || ROADMAP_PHASES[0];

  const allModules: Array<{
    title: string;
    desc: string;
    href: string;
    badge: string;
    category: ModuleCategory;
    icon: typeof FolderGit2;
  }> = [
    {
      title: "Workspace & File Baru",
      desc: "Buat folder proyek sendiri, notebook .ipynb baru dari 5 template, dan jalankan eksperimen kode.",
      href: "/workspace",
      badge: "5 Template",
      category: "workspace",
      icon: FolderGit2,
    },
    {
      title: `Notebook Lab (${stats.notebooks})`,
      desc: "22 wajib, 6 opsional, dan 10 lanjutan (GBDT, Tabular DL, PCD, CNN, RAG, LoRA) langsung jalan.",
      href: "/notebook",
      badge: `${stats.notebooks} Notebook`,
      category: "workspace",
      icon: Code2,
    },
    {
      title: "SQL Studio & Big Data",
      desc: "Editor SQLite & DuckDB interaktif dengan 20 query referensi Q01 sampai Q20 dan 30 auto grader.",
      href: "/sql",
      badge: `${stats.sqlChallenges} Tantangan`,
      category: "workspace",
      icon: Database,
    },
    {
      title: `Algoritma (${stats.algorithms}) & Rumus`,
      desc: "Persamaan matematika KaTeX lengkap dengan peta setiap simbol rumus ke sintaks Python.",
      href: "/algoritma",
      badge: "KaTeX + Kode",
      category: "tabular",
      icon: Brain,
    },
    {
      title: "Kurikulum 57 Minggu",
      desc: "Materi runtut 1 tahun penuh dilengkapi checklist harian, refleksi, dan 285 kuis pertemuan.",
      href: "/kurikulum",
      badge: `${stats.meetings} Minggu`,
      category: "tabular",
      icon: GraduationCap,
    },
    {
      title: "PCD, Computer Vision & DL",
      desc: "Langkah demi langkah Pengolahan Citra Digital (akuisisi, CLAHE, Canny, HOG) sampai PyTorch CNN.",
      href: "/ai-ml-mastery",
      badge: "Citra + PyTorch",
      category: "cvdl",
      icon: Layers,
    },
    {
      title: "Arena Lomba & 12 Kasus",
      desc: "Evaluasi submission CSV instan di bawah 5 ms, papan peringkat pribadi, dan latihan interview.",
      href: "/kasus",
      badge: "Leaderboard",
      category: "aimlops",
      icon: Trophy,
    },
    {
      title: "MLOps, Big Data & AI Tutor",
      desc: "Packaging model ke FastAPI, Docker, HF Spaces, ditambah AI Tutor 5 lapis yang menyimpan sesi chat.",
      href: "/mlops",
      badge: "Produksi + AI",
      category: "aimlops",
      icon: Server,
    },
  ];

  const visibleModules =
    activeCategory === "semua"
      ? allModules
      : allModules.filter((m) => m.category === activeCategory);

  return (
    <div className="space-y-14 pb-12">
      {/* 1. Hero Section: Clean Typography + Smooth Motion + Three.js PowerShell Shell */}
      <section className="zaa-rise relative overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-8 lg:grid lg:grid-cols-12 lg:items-center lg:gap-7">
        <div
          aria-hidden="true"
          className="zaa-drift pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[var(--accent)]/10 blur-3xl"
        />

        <div className="relative z-10 space-y-4 lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--accent)]/30 bg-[var(--accent)]/10 px-3 py-1 text-xs font-semibold text-[var(--accent)]">
            <span className="zaa-halo h-2 w-2 rounded-full bg-[var(--accent)]" />
            <Terminal className="h-3.5 w-3.5" />
            <span>ZAA&apos;DS · From Beginner to Advanced</span>
          </div>

          <h1 className="text-2xl font-extrabold leading-tight tracking-tight sm:text-4xl">
            Belajar Data Science & AI Lebih Terarah, Langsung Praktik dalam Satu Workbench
          </h1>

          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            Mulai dari halaman ini, masuk ke akun pribadimu, lalu nikmati Workspace lengkap berisi kurikulum 57 minggu, 38 notebook interaktif, SQL Studio, Tabular ML, Pengolahan Citra Digital, Computer Vision, Deep Learning, dan AI Tutor gratis.
          </p>

          <div className="flex flex-wrap gap-2.5 pt-1">
            {authUser ? (
              <>
                <Link
                  href="/workspace"
                  className="zaa-sheen-btn inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <FolderGit2 className="h-4 w-4" />
                  <span>Masuk ke Workspace</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="#cara-pakai"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5 text-sm font-semibold transition hover:-translate-y-0.5 hover:border-[var(--accent)]"
                >
                  <span>Lihat Cara Pakai</span>
                </a>
              </>
            ) : (
              <>
                <Link
                  href="/auth?mode=signup"
                  className="zaa-sheen-btn inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <UserPlus className="h-4 w-4" />
                  <span>Daftar Akun</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/auth"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5 text-sm font-semibold transition hover:-translate-y-0.5 hover:border-[var(--accent)]"
                >
                  <LogIn className="h-4 w-4 text-[var(--accent)]" />
                  <span>Masuk</span>
                </Link>
              </>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-2 sm:grid-cols-4">
            {[
              { v: `${stats.meetings}`, l: "Minggu" },
              { v: `${stats.notebooks}`, l: "Notebook" },
              { v: `${stats.quizzes}`, l: "Kuis Instan" },
              { v: `${stats.datasets}`, l: "Dataset" },
            ].map((m, i) => (
              <div
                key={m.l}
                style={{ animationDelay: `${i * 70}ms` }}
                className="zaa-rise rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2.5 transition hover:border-[var(--accent)]/60"
              >
                <p className="font-mono text-lg font-bold text-[var(--accent)]">{m.v}</p>
                <p className="text-[11px] text-[var(--text-secondary)]">{m.l}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 mt-6 lg:col-span-6 lg:mt-0">
          <PowerShellThreeHero />
        </div>
      </section>

      {/* 2. Tentang ZAA'DS (3 Nilai Utama) */}
      <section id="tentang" className="zaa-reveal scroll-mt-20 space-y-5">
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
            Tentang ZAA&apos;DS
          </p>
          <h2 className="mt-1 text-xl font-bold tracking-tight sm:text-2xl">
            Satu Platform Terpadu untuk Belajar, Menulis Kode, dan Menyimpan Progres
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
            Dirancang agar pemula tidak tersesat saat berpindah dari dasar Python menuju Machine Learning, Pengolahan Citra Digital, hingga produksi model.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {VALUE_HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 transition hover:-translate-y-0.5 hover:border-[var(--accent)]/60"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent)]/12 text-[var(--accent)]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-3.5 text-sm font-bold">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Interactive Cara Penggunaan Cards */}
      <section id="cara-pakai" className="zaa-reveal scroll-mt-20 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="inline-flex items-center gap-1 font-mono text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
              <Sparkles className="h-3.5 w-3.5" />
              Alur Penggunaan
            </p>
            <h2 className="mt-0.5 text-xl font-bold tracking-tight sm:text-2xl">
              Cara Pakai ZAA&apos;DS dalam 5 Langkah Sederhana
            </h2>
          </div>
          <span className="text-xs text-[var(--text-secondary)]">Klik tiap kartu untuk melihat detail alurnya</span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {USAGE_STEPS.map((s) => {
            const Icon = s.icon;
            const selected = s.id === activeStepId;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setActiveStepId(s.id)}
                className={`group flex flex-col justify-between rounded-xl border p-4 text-left transition-all duration-300 cursor-pointer ${
                  selected
                    ? "-translate-y-1 border-[var(--accent)] bg-[var(--accent)]/10 shadow-md"
                    : "border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:-translate-y-0.5 hover:border-[var(--accent)]/60 hover:shadow-sm"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-[var(--accent)]">Langkah {s.num}</span>
                    <Icon
                      className={`h-4 w-4 transition-transform duration-300 ${
                        selected ? "scale-110 text-[var(--accent)]" : "text-[var(--text-secondary)] group-hover:text-[var(--accent)]"
                      }`}
                    />
                  </div>
                  <h3 className="mt-2 text-sm font-bold">{s.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">{s.short}</p>
                </div>
                <span className="mt-3 inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[var(--accent)]">
                  {selected ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Aktif</span>
                    </>
                  ) : (
                    <span>Pilih langkah</span>
                  )}
                </span>
              </button>
            );
          })}
        </div>

        <div
          key={activeStep.id}
          className="zaa-rise flex flex-col justify-between gap-4 rounded-2xl border border-[var(--accent)]/35 bg-[var(--bg-surface)] p-5 shadow-sm sm:flex-row sm:items-center"
        >
          <div className="flex max-w-3xl items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)]/15 text-[var(--accent)]">
              <ActiveIcon className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="font-mono text-xs font-bold text-[var(--accent)]">
                Langkah {activeStep.num} · {activeStep.title}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">{activeStep.detail}</p>
            </div>
          </div>
          <Link
            href={resolveHref(activeStep.targetPath)}
            className="zaa-sheen-btn inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-xs font-semibold text-white transition hover:opacity-95"
          >
            <span>{authUser ? activeStep.ctaLoggedIn : activeStep.ctaLoggedOut}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      {/* 4. Filterable Module Explorer (Terinspirasi kategori interaktif JOINTS x INSPIRE) */}
      <section id="modul" className="zaa-reveal scroll-mt-20 space-y-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
              Ruang Praktik
            </p>
            <h2 className="mt-0.5 text-xl font-bold tracking-tight sm:text-2xl">
              Temukan Modul Belajar di Dalam Workspace
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {CATEGORY_TABS.map((tab) => {
              const active = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveCategory(tab.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                    active
                      ? "bg-[var(--accent)] text-white shadow-sm"
                      : "border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {visibleModules.map((m) => {
            const Icon = m.icon;
            return (
              <Link
                key={m.href}
                href={resolveHref(m.href)}
                className="group flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[var(--accent)] hover:shadow-md"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--accent)]/12 text-[var(--accent)] transition-transform duration-300 group-hover:scale-105">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--text-secondary)]">
                      {m.badge}
                    </span>
                  </div>
                  <h3 className="mt-3 text-sm font-bold group-hover:text-[var(--accent)]">{m.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">{m.desc}</p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)]">
                  <span>{authUser ? "Buka di Workspace" : "Masuk untuk membuka"}</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 5. Kurikulum Singkat (Preview 4 Fase di Landing, Kurikulum Lengkap 57 Minggu di Workspace) */}
      <section id="kurikulum-singkat" className="zaa-reveal scroll-mt-20 space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
              Kurikulum Singkat
            </p>
            <h2 className="mt-0.5 text-xl font-bold tracking-tight sm:text-2xl">
              Ringkasan 4 Fase Belajar dari Minggu 01 sampai Minggu 57
            </h2>
          </div>
          <span className="text-xs text-[var(--text-secondary)]">
            Klik fase untuk melihat rincian singkat materi
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {ROADMAP_PHASES.map((rp) => {
            const selected = rp.id === activePhaseId;
            return (
              <button
                key={rp.id}
                type="button"
                onClick={() => setActivePhaseId(rp.id)}
                className={`relative flex flex-col justify-between rounded-2xl border p-5 text-left transition cursor-pointer ${
                  selected
                    ? "-translate-y-1 border-[var(--accent)] bg-[var(--accent)]/10 shadow-md"
                    : "border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:-translate-y-0.5 hover:border-[var(--accent)]/60"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-[var(--accent)]">{rp.phase}</span>
                    <span className="rounded-full bg-[var(--accent)]/12 px-2 py-0.5 text-[10px] font-semibold text-[var(--accent)]">
                      {rp.badge}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-[11px] text-[var(--text-secondary)]">{rp.weeks}</p>
                  <h3 className="mt-2.5 text-sm font-bold">{rp.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">{rp.desc}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Rincian Singkat Fase Aktif */}
        <div
          key={activePhase.id}
          className="zaa-rise rounded-2xl border border-[var(--accent)]/35 bg-[var(--bg-surface)] p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-mono text-xs font-bold text-[var(--accent)]">
                {activePhase.phase} · {activePhase.weeks}
              </p>
              <h3 className="mt-0.5 text-sm font-bold">{activePhase.title}</h3>
            </div>
            <Link
              href={resolveHref("/kurikulum")}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] hover:underline"
            >
              <span>{authUser ? "Buka kurikulum lengkap di Workspace" : "Masuk untuk buka kurikulum lengkap"}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
            {activePhase.highlights.map((h) => (
              <li
                key={h}
                className="flex items-start gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-xs leading-relaxed text-[var(--text-secondary)]"
              >
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
                <span>{h}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 6. FAQ Interaktif (Accordion) */}
      <section id="faq" className="zaa-reveal scroll-mt-20 space-y-4">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
            Frequently Asked Questions
          </p>
          <h2 className="mt-0.5 text-xl font-bold tracking-tight sm:text-2xl">
            Pertanyaan yang Sering Ditanyakan
          </h2>
        </div>

        <div className="space-y-2.5">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div
                key={item.q}
                className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] transition hover:border-[var(--accent)]/50"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer"
                >
                  <span className="text-sm font-semibold">{item.q}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[var(--text-secondary)] transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-[var(--accent)]" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-[var(--border-subtle)] px-5 py-3.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 7. Bottom CTA Banner */}
      <section className="zaa-reveal relative overflow-hidden rounded-2xl border border-[var(--accent)]/35 bg-[var(--bg-surface)] p-6 text-center sm:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/2 h-52 w-80 -translate-x-1/2 rounded-full bg-[var(--accent)]/12 blur-3xl"
        />
        <div className="relative z-10 mx-auto max-w-2xl space-y-3">
          <h2 className="text-xl font-extrabold tracking-tight sm:text-3xl">
            Siap Mulai Perjalanan Data Science & AI Kamu Hari Ini?
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">
            {authUser
              ? `Selamat datang kembali, ${authUser.name.split(" ")[0]}. Lanjutkan latihanmu langsung di Workspace pribadi.`
              : "Buat akun gratis dalam 15 detik, lalu langsung akses seluruh Workspace, 38 Notebook, SQL Studio, dan AI Tutor."}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
            {authUser ? (
              <Link
                href="/workspace"
                className="zaa-sheen-btn inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <FolderGit2 className="h-4 w-4" />
                <span>Masuk ke Workspace</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  href="/auth?mode=signup"
                  className="zaa-sheen-btn inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <UserPlus className="h-4 w-4" />
                  <span>Daftar Akun</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/auth"
                  className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-5 py-3 text-sm font-semibold transition hover:border-[var(--accent)]"
                >
                  <LogIn className="h-4 w-4 text-[var(--accent)]" />
                  <span>Masuk</span>
                </Link>
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
