"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  Brain,
  Code2,
  Database,
  FolderGit2,
  GraduationCap,
  Layers,
  LogIn,
  ShieldCheck,
  Terminal,
  Trophy,
} from "lucide-react";
import { PowerShellThreeHero } from "./PowerShellThreeHero";

interface LandingStats {
  meetings: number;
  notebooks: number;
  datasets: number;
  sqlChallenges: number;
  algorithms: number;
  quizzes: number;
}

const USAGE_STEPS = [
  {
    id: "step-1",
    num: "01",
    title: "Buat Akun atau Langsung Mulai",
    short: "Sign Up gratis agar progres, skor kuis, dan sesi chat tersimpan pribadi.",
    detail:
      "Klik Masuk / Daftar untuk membuat akun ZAA'DS milikmu. Seluruh riwayat chat AI Tutor, hasil kuis, dan progres belajar tersimpan otomatis terpisah per akun sehingga aman dipakai lintas sesi.",
    href: "/auth",
    cta: "Buka Halaman Akun",
    icon: LogIn,
  },
  {
    id: "step-2",
    num: "02",
    title: "Ikuti Kurikulum 57 Minggu",
    short: "Urutan belajar jelas dari Python dasar sampai CV, Deep Learning, dan LLM.",
    detail:
      "Mulai dari Minggu 01 di menu Kurikulum. Setiap pertemuan berisi penjelasan 4 lapis (definisi, analogi, fungsi, contoh), checklist praktik, dan 5 soal kuis pilihan ganda dengan koreksi langsung hijau atau merah beserta pembahasan.",
    href: "/kurikulum",
    cta: "Buka Kurikulum 57 Minggu",
    icon: GraduationCap,
  },
  {
    id: "step-3",
    num: "03",
    title: "Praktik di Notebook Lab & Workspace",
    short: "Jalankan 38 notebook langsung di browser atau buat proyek baru sendiri.",
    detail:
      "Buka Notebook Lab untuk menjalankan kode Python + grafik inline tanpa perlu install apa pun (otomatis memilih Docker GPU lokal, klaster Cloud Railway, atau Browser WASM). Di menu Workspace, kamu bisa membuat folder proyek dan file .ipynb / .py / .sql baru.",
    href: "/workspace",
    cta: "Buka Workspace & Notebook",
    icon: Code2,
  },
  {
    id: "step-4",
    num: "04",
    title: "Latihan SQL, Rumus KaTeX, & Lomba",
    short: "Auto grader SQLite/DuckDB, peta rumus ke Python, & Leaderboard instan.",
    detail:
      "Asah kueri di SQL Studio (20 query referensi + 30 tantangan berpenilaian otomatis), pahami hubungan rumus statistika ke sintaks Python di menu Algoritma, lalu uji file CSV prediksimu secara instan di Arena Kompetisi.",
    href: "/sql",
    cta: "Buka SQL Studio & Algoritma",
    icon: Database,
  },
  {
    id: "step-5",
    num: "05",
    title: "Tanya AI Tutor Gratis 5 Lapis",
    short: "Mode Guide, Tulis Kode, dan Debug Error dengan riwayat sesi tersimpan.",
    detail:
      "Setiap kali bingung di notebook atau SQL, buka AI Tutor untuk bertanya langsung. Router 5 lapis otomatis berganti model gratis tanpa macet, tanpa menampilkan teks proses berpikir, dan seluruh percakapan otomatis tersimpan per sesi.",
    href: "/ai-tutor",
    cta: "Buka AI Tutor Sekarang",
    icon: Bot,
  },
];

export function LandingInteractive({ stats }: { stats: LandingStats }) {
  const [activeStepId, setActiveStepId] = useState(USAGE_STEPS[0].id);
  const activeStep = USAGE_STEPS.find((s) => s.id === activeStepId) || USAGE_STEPS[0];
  const ActiveIcon = activeStep.icon;

  const quickModules = [
    {
      title: "Dasbor & Peta 1 Tahun",
      desc: "Ringkasan statistik kurikulum, jalur 4 langkah, dan navigasi progres belajarmu.",
      href: "/dashboard",
      icon: GraduationCap,
    },
    {
      title: `Notebook Lab (${stats.notebooks})`,
      desc: "22 wajib, 6 opsional, dan 10 lanjutan (GBDT, Tabular DL, PCD, CNN, RAG, LoRA).",
      href: "/notebook",
      icon: Code2,
    },
    {
      title: "Workspace & File Baru",
      desc: "Buat folder proyek, notebook .ipynb baru dari 5 template, dan jalankan skrip sendiri.",
      href: "/workspace",
      icon: FolderGit2,
    },
    {
      title: `Algoritma (${stats.algorithms}) & Rumus`,
      desc: "Persamaan matematika KaTeX lengkap dengan peta simbol rumus ke sintaks Python.",
      href: "/algoritma",
      icon: Brain,
    },
    {
      title: "PCD, CV Klasik, DL & AI",
      desc: "Dari akuisisi citra, filter Canny/CLAHE, HOG/SVM, sampai PyTorch CNN & LLM.",
      href: "/ai-ml-mastery",
      icon: Layers,
    },
    {
      title: "Arena Lomba & 12 Kasus",
      desc: "Evaluasi submission CSV instan (< 5 ms), studi kasus nyata, & latihan interview.",
      href: "/kasus",
      icon: Trophy,
    },
  ];

  return (
    <div className="space-y-10 pb-8">
      {/* Hero Section: Clean Typography + Interactive Three.js PowerShell Shell */}
      <section className="grid grid-cols-1 items-center gap-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--accent)]/30 bg-[var(--accent)]/10 px-3 py-1 text-xs font-semibold text-[var(--accent)]">
            <Terminal className="h-3.5 w-3.5" />
            <span>ZAA&apos;DS · From Beginner to Advanced</span>
          </div>

          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            Satu Workbench Open Source untuk Belajar Data Science & AI dari Nol
          </h1>

          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            Pelajari Python, SQL, Big Data, Tabular ML, Pengolahan Citra Digital, Computer Vision, Deep Learning, LLM, dan MLOps secara urut. Langsung jalankan kode di browser tanpa ribet instalasi, atau sambungkan ke Docker GPU lokalmu.
          </p>

          <div className="flex flex-wrap gap-2.5 pt-1">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
            >
              <span>Mulai Belajar</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/auth"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5 text-sm font-semibold transition hover:border-[var(--accent)]"
            >
              <LogIn className="h-4 w-4 text-[var(--accent)]" />
              <span>Masuk / Daftar</span>
            </Link>
            <Link
              href="/workspace"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5 text-sm font-semibold transition hover:border-[var(--accent)]"
            >
              <FolderGit2 className="h-4 w-4 text-[var(--accent)]" />
              <span>Workspace Baru</span>
            </Link>
          </div>

          <div className="grid grid-cols-3 gap-2.5 pt-3 sm:grid-cols-4">
            {[
              { v: `${stats.meetings}`, l: "Minggu" },
              { v: `${stats.notebooks}`, l: "Notebook" },
              { v: `${stats.quizzes}`, l: "Kuis Instan" },
              { v: `${stats.datasets}`, l: "Dataset" },
            ].map((m) => (
              <div
                key={m.l}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2"
              >
                <p className="font-mono text-lg font-bold text-[var(--accent)]">{m.v}</p>
                <p className="text-[11px] text-[var(--text-secondary)]">{m.l}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6">
          <PowerShellThreeHero />
        </div>
      </section>

      {/* Interactive Cara Penggunaan Cards */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
              Panduan Singkat
            </p>
            <h2 className="text-xl font-bold tracking-tight">Cara Menggunakan ZAA&apos;DS (5 Langkah Praktis)</h2>
          </div>
          <span className="text-xs text-[var(--text-secondary)]">Klik tiap kartu untuk melihat rincian langkahnya</span>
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
                className={`flex flex-col justify-between rounded-xl border p-4 text-left transition cursor-pointer ${
                  selected
                    ? "border-[var(--accent)] bg-[var(--accent)]/10 shadow-sm"
                    : "border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--accent)]/60"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-[var(--accent)]">Langkah {s.num}</span>
                    <Icon className="h-4 w-4 text-[var(--accent)]" />
                  </div>
                  <h3 className="mt-2 text-sm font-bold">{s.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">{s.short}</p>
                </div>
                <span className="mt-3 font-mono text-[11px] font-semibold text-[var(--accent)]">
                  {selected ? "Sedang dipilih" : "Lihat cara pakai"}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Step Detail Box */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--accent)]/35 bg-[var(--bg-surface)] p-5">
          <div className="flex max-w-3xl items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent)]/15 text-[var(--accent)]">
              <ActiveIcon className="h-5 w-5" />
            </div>
            <div>
              <p className="font-mono text-xs font-bold text-[var(--accent)]">
                Langkah {activeStep.num} · {activeStep.title}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-[var(--text-secondary)]">{activeStep.detail}</p>
            </div>
          </div>
          <Link
            href={activeStep.href}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
          >
            <span>{activeStep.cta}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      {/* Quick Module Access Cards */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold tracking-tight">Ruang Praktik Utama</h2>
          <span className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
            <ShieldCheck className="h-3.5 w-3.5 text-[var(--accent)]" />
            Terhubung klaster 2 Node Round Robin + cadangan Browser WASM
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {quickModules.map((m) => {
            const Icon = m.icon;
            return (
              <Link
                key={m.href}
                href={m.href}
                className="group flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 transition hover:border-[var(--accent)]"
              >
                <div>
                  <Icon className="h-5 w-5 text-[var(--accent)]" />
                  <h3 className="mt-2.5 text-sm font-bold group-hover:text-[var(--accent)]">{m.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">{m.desc}</p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)]">
                  <span>Buka</span>
                  <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
