"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  Brain,
  CheckCircle2,
  Code2,
  Database,
  FolderGit2,
  GraduationCap,
  Layers,
  LogIn,
  ShieldCheck,
  Sparkles,
  Terminal,
  Trophy,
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

const USAGE_STEPS = [
  {
    id: "step-1",
    num: "01",
    title: "Masuk / Daftar Akun",
    short: "Simpan progres kuis, sesi chat AI, dan file proyek terpisah khusus akunmu.",
    detail:
      "Daftar akun gratis di halaman Akun ZAA'DS. Begitu kamu masuk, tombol navbar otomatis mengarah langsung ke Workspace milikmu dan seluruh riwayat chat AI serta skor kuis tersimpan aman.",
    href: "/auth",
    cta: "Masuk / Daftar Sekarang",
    icon: LogIn,
  },
  {
    id: "step-2",
    num: "02",
    title: "Buka Workspace & Notebook",
    short: "Buat folder proyek baru, pilih template .ipynb, atau jalankan 38 notebook.",
    detail:
      "Di menu Workspace, kamu bisa membuat direktori proyek, notebook .ipynb baru (ML, EDA, PCD, DL PyTorch, Kosong), dan menjalankan kode Python langsung di browser atau otomatis memakai GPU RTX lokalmu.",
    href: "/workspace",
    cta: "Buka Workspace",
    icon: FolderGit2,
  },
  {
    id: "step-3",
    num: "03",
    title: "Ikuti Kurikulum 57 Minggu",
    short: "Urutan belajar jelas dari Python dasar sampai CV, Deep Learning, dan LLM.",
    detail:
      "Buka Kurikulum mulai Minggu 01. Setiap pertemuan menyediakan penjelasan 4 lapis (definisi, analogi, fungsi, contoh), checklist praktik, dan 5 soal kuis pilihan ganda dengan koreksi langsung hijau atau merah beserta pembahasan.",
    href: "/kurikulum",
    cta: "Buka Kurikulum 57 Minggu",
    icon: GraduationCap,
  },
  {
    id: "step-4",
    num: "04",
    title: "Latihan SQL, Rumus, & Lomba",
    short: "Auto grader SQLite/DuckDB, peta rumus KaTeX ke Python, & Leaderboard instan.",
    detail:
      "Latih 30 tantangan SQL berpenilaian otomatis, pahami hubungan rumus statistika ke sintaks Python di halaman Algoritma, lalu unggah prediksi CSV di Arena Lomba dengan evaluasi instan di bawah 5 milidetik.",
    href: "/sql",
    cta: "Buka SQL & Algoritma",
    icon: Database,
  },
  {
    id: "step-5",
    num: "05",
    title: "Tanya AI Tutor & Bot WA",
    short: "Router AI gratis 5 lapis anti macet dengan riwayat sesi tersimpan penuh.",
    detail:
      "Saat menemui error atau butuh penjelasan langkah demi langkah, buka AI Tutor (Mode Guide, Tulis Kode, atau Debug Error). Sesi percakapan otomatis dinamai dan tersimpan di browser sekaligus database.",
    href: "/ai-tutor",
    cta: "Buka AI Tutor",
    icon: Bot,
  },
];

export function LandingInteractive({ stats }: { stats: LandingStats }) {
  const [activeStepId, setActiveStepId] = useState(USAGE_STEPS[0].id);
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

  const activeStep = USAGE_STEPS.find((s) => s.id === activeStepId) || USAGE_STEPS[0];
  const ActiveIcon = activeStep.icon;

  const quickModules = [
    {
      title: "Workspace & File Baru",
      desc: "Buat folder proyek, notebook .ipynb baru dari 5 template, dan jalankan skrip sendiri.",
      href: "/workspace",
      icon: FolderGit2,
    },
    {
      title: `Notebook Lab (${stats.notebooks})`,
      desc: "22 wajib, 6 opsional, dan 10 lanjutan (GBDT, Tabular DL, PCD, CNN, RAG, LoRA).",
      href: "/notebook",
      icon: Code2,
    },
    {
      title: "Peta Belajar 1 Tahun",
      desc: "Ringkasan statistik kurikulum, jalur 4 langkah terarah, dan pantauan progres.",
      href: "/dashboard",
      icon: GraduationCap,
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
    <div className="space-y-10 pb-10">
      {/* Hero Section: Clean Typography + Smooth Motion + Three.js PowerShell Shell */}
      <section className="zaa-rise relative overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-8 lg:grid lg:grid-cols-12 lg:items-center lg:gap-7">
        {/* Subtle ambient accent glow (zero neon slop) */}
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
            Tidak perlu loncat antar puluhan tab tutorial. ZAA&apos;DS menyatukan kurikulum 57 minggu, 38 notebook interaktif, SQL Studio, Tabular ML, Pengolahan Citra Digital, Computer Vision, Deep Learning, dan AI Tutor gratis langsung di browser.
          </p>

          <div className="flex flex-wrap gap-2.5 pt-1">
            {authUser ? (
              <Link
                href="/workspace"
                className="zaa-sheen-btn inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <FolderGit2 className="h-4 w-4" />
                <span>Masuk ke Workspace</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  href="/workspace"
                  className="zaa-sheen-btn inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <span>Mulai di Workspace</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/auth"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5 text-sm font-semibold transition hover:-translate-y-0.5 hover:border-[var(--accent)]"
                >
                  <LogIn className="h-4 w-4 text-[var(--accent)]" />
                  <span>Masuk / Daftar</span>
                </Link>
              </>
            )}
            <Link
              href="/kurikulum"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5 text-sm font-semibold transition hover:-translate-y-0.5 hover:border-[var(--accent)]"
            >
              <GraduationCap className="h-4 w-4 text-[var(--accent)]" />
              <span>Lihat Kurikulum</span>
            </Link>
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

      {/* Interactive Cara Penggunaan Cards (Scroll Reveal + Animated Detail Switch) */}
      <section id="cara-pakai" className="zaa-reveal scroll-mt-20 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="inline-flex items-center gap-1 font-mono text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
              <Sparkles className="h-3.5 w-3.5" />
              Panduan Penggunaan
            </p>
            <h2 className="mt-0.5 text-xl font-bold tracking-tight sm:text-2xl">
              Cara Pakai ZAA&apos;DS dalam 5 Langkah Sederhana
            </h2>
          </div>
          <span className="text-xs text-[var(--text-secondary)]">Klik tiap kartu untuk melihat alur pakainya</span>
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
                    <Icon className={`h-4 w-4 transition-transform duration-300 ${selected ? "scale-110 text-[var(--accent)]" : "text-[var(--text-secondary)] group-hover:text-[var(--accent)]"}`} />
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

        {/* Active Step Animated Detail Panel */}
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
            href={activeStep.href}
            className="zaa-sheen-btn inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-xs font-semibold text-white transition hover:opacity-95"
          >
            <span>{activeStep.cta}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      {/* Quick Module Cards Grid */}
      <section id="modul" className="zaa-reveal scroll-mt-20 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold tracking-tight">Ruang Praktik Utama</h2>
          <span className="inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)]">
            <ShieldCheck className="h-3.5 w-3.5 text-[var(--accent)]" />
            Klaster 2 Node Round Robin + cadangan Browser WASM
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {quickModules.map((m) => {
            const Icon = m.icon;
            return (
              <Link
                key={m.href}
                href={m.href}
                className="group flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[var(--accent)] hover:shadow-md"
              >
                <div>
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--accent)]/12 text-[var(--accent)] transition-transform duration-300 group-hover:scale-105">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-3 text-sm font-bold group-hover:text-[var(--accent)]">{m.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">{m.desc}</p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)]">
                  <span>Buka modul</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
