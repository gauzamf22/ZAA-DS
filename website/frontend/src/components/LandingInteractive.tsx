"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Bot,
  Code2,
  Database,
  FolderGit2,
  GraduationCap,
  LogIn,
  Terminal,
  UserPlus,
} from "lucide-react";
import { AUTH_CHANGE_EVENT, AuthUser, getStoredUser } from "@/lib/auth-client";
import { getCloudBackendPool } from "@/lib/backend-client";
import { PowerShellThreeHero } from "./PowerShellThreeHero";
import { TechBrandIcon, TechIconKey } from "./TechBrandIcon";

interface LandingStats {
  meetings: number;
  notebooks: number;
  datasets: number;
  sqlChallenges: number;
  algorithms: number;
  quizzes: number;
}

const MARQUEE_ROW_1: Array<{ label: string; icon: TechIconKey }> = [
  { label: "Python 3.13", icon: "python" },
  { label: "NumPy & Pandas", icon: "pandas" },
  { label: "SQLite Studio", icon: "sqlite" },
  { label: "DuckDB OLAP", icon: "duckdb" },
  { label: "Polars", icon: "polars" },
  { label: "Scikit Learn", icon: "sklearn" },
  { label: "XGBoost", icon: "xgboost" },
  { label: "LightGBM", icon: "lightgbm" },
  { label: "CatBoost", icon: "catboost" },
  { label: "Optuna", icon: "optuna" },
];

const MARQUEE_ROW_2: Array<{ label: string; icon: TechIconKey }> = [
  { label: "OpenCV & PCD", icon: "opencv" },
  { label: "PyTorch CNN", icon: "pytorch" },
  { label: "Transformer", icon: "transformer" },
  { label: "RAG & LoRA", icon: "rag" },
  { label: "AI Agents", icon: "agents" },
  { label: "FastAPI", icon: "fastapi" },
  { label: "Docker RTX", icon: "docker" },
  { label: "Hugging Face", icon: "huggingface" },
  { label: "MLOps", icon: "mlops" },
];

const KURIKULUM_SINGKAT = [
  { num: "01", title: "Python & SQL", weeks: "Minggu 01 s.d. 14", pct: 25 },
  { num: "02", title: "ML & Tabular", weeks: "Minggu 15 s.d. 30", pct: 50 },
  { num: "03", title: "Big Data & MLOps", weeks: "Minggu 31 s.d. 44", pct: 75 },
  { num: "04", title: "CV, DL & LLM", weeks: "Minggu 45 s.d. 57", pct: 100 },
];

function AnimatedCounter({ target, suffix = "" }: { target: number; suffix?: string }) {
  const [val, setVal] = useState(target);

  useEffect(() => {
    let raf = 0;
    const duration = 650;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(target * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);

  return (
    <span>
      {val}
      {suffix}
    </span>
  );
}

export function LandingInteractive({ stats }: { stats: LandingStats }) {
  const [scrollPct, setScrollPct] = useState(0);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [liveDatasetCount, setLiveDatasetCount] = useState<number>(stats.datasets);

  useEffect(() => {
    const sync = () => setAuthUser(getStoredUser());
    sync();
    window.addEventListener(AUTH_CHANGE_EVENT, sync);
    return () => window.removeEventListener(AUTH_CHANGE_EVENT, sync);
  }, []);

  // Update otomatis jumlah dataset dari live API backend
  useEffect(() => {
    let alive = true;
    const base = getCloudBackendPool()[0];
    if (!base) return;
    const timer = window.setTimeout(async () => {
      try {
        const [dsRes, compRes] = await Promise.allSettled([
          fetch(`${base}/api/datasets`, { cache: "no-store" }),
          fetch(`${base}/api/competitions/catalog`, { cache: "no-store" }),
        ]);
        let apiDatasets = stats.datasets;
        if (dsRes.status === "fulfilled" && dsRes.value.ok) {
          const d = await dsRes.value.json();
          const n = Number(d?.total ?? (Array.isArray(d?.datasets) ? d.datasets.length : 0));
          if (Number.isFinite(n) && n > 0) apiDatasets = Math.max(apiDatasets, n);
        }
        let hostedCount = 0;
        if (compRes.status === "fulfilled" && compRes.value.ok) {
          const c = await compRes.value.json();
          if (Array.isArray(c?.competitions)) {
            hostedCount = c.competitions.filter(
              (x: { has_train?: boolean; has_test?: boolean }) => x.has_train || x.has_test
            ).length;
          }
        }
        if (alive) {
          setLiveDatasetCount(apiDatasets + hostedCount);
        }
      } catch {
        // tetap tampilkan jumlah statis jika offline
      }
    }, 900);
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [stats.datasets]);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const total = Math.max(1, doc.scrollHeight - window.innerHeight);
      setScrollPct(Math.min(100, Math.max(0, (window.scrollY / total) * 100)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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
    if (authUser) return targetPath;
    return `/auth?next=${encodeURIComponent(targetPath)}`;
  };

  const focusModules = [
    {
      code: "MOD.01",
      title: "Kurikulum 57 Minggu",
      meta: `${stats.meetings} Pertemuan`,
      href: "/kurikulum",
      icon: GraduationCap,
    },
    {
      code: "MOD.02",
      title: "Workspace & Notebook",
      meta: `${stats.notebooks} Modul`,
      href: "/workspace",
      icon: Code2,
    },
    {
      code: "MOD.03",
      title: "SQL & Big Data",
      meta: `${stats.sqlChallenges} Tantangan`,
      href: "/sql",
      icon: Database,
    },
    {
      code: "MOD.04",
      title: "AI Tutor Gratis",
      meta: "5 Lapis",
      href: "/ai-tutor",
      icon: Bot,
    },
  ];

  return (
    <div className="space-y-12 pb-12 sm:space-y-16 sm:pb-16 lg:space-y-20">
      {/* Scroll Progress Bar */}
      <div className="pointer-events-none fixed left-0 top-0 z-50 h-0.5 w-full bg-transparent">
        <div
          className="h-full bg-[var(--accent)] transition-[width] duration-150 ease-out"
          style={{ width: `${scrollPct}%` }}
        />
      </div>

      {/* 1. Hero Section */}
      <section className="relative overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-8 lg:grid lg:grid-cols-12 lg:items-center lg:gap-10 lg:p-10">
        <div className="relative z-10 space-y-5 sm:space-y-6 lg:col-span-6">
          <div className="inline-flex max-w-full items-center gap-2 border-l-2 border-[var(--accent)] pl-2.5 font-mono text-[11px] font-semibold tracking-wide text-[var(--text-secondary)] sm:text-xs">
            <Terminal className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
            <span className="truncate">ZAA&apos;DS · From Beginner to Advanced</span>
          </div>

          <h1 className="text-[2.45rem] font-extrabold leading-[1.04] tracking-tight sm:text-6xl lg:text-[4.25rem]">
            Belajar
            <br />
            <span className="text-[var(--accent)]">Data Science.</span>
          </h1>

          <p
            data-no-translate="true"
            className="font-mono text-base font-bold tracking-tight text-[var(--text-primary)] sm:text-xl"
          >
            <span className="text-[var(--accent)]">&gt;</span> Larp It Till You Learn It
          </p>

          <div className="grid grid-cols-2 gap-2.5 pt-1 sm:flex sm:flex-wrap sm:gap-3">
            {authUser ? (
              <Link
                href="/workspace"
                className="zaa-sheen-btn col-span-2 inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-white transition hover:opacity-95 sm:col-span-1"
              >
                <FolderGit2 className="h-4 w-4" />
                <span>Masuk ke Workspace</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  href="/auth?mode=signup"
                  className="zaa-sheen-btn inline-flex items-center justify-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-white transition hover:opacity-95 sm:px-6"
                >
                  <UserPlus className="h-4 w-4 shrink-0" />
                  <span>Daftar Akun</span>
                  <ArrowUpRight className="hidden h-4 w-4 sm:inline" />
                </Link>
                <Link
                  href="/auth"
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3 text-sm font-semibold transition hover:border-[var(--accent)] sm:px-5"
                >
                  <LogIn className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                  <span>Masuk</span>
                </Link>
              </>
            )}
          </div>

          {/* Hairline 4-column Telemetry Stat Strip (Non-bubbly, Data Science Aesthetic) */}
          <div className="grid grid-cols-2 divide-x divide-y divide-[var(--border-subtle)] overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] sm:grid-cols-4 sm:divide-y-0">
            {[
              { v: stats.meetings, s: "", l: "Minggu" },
              { v: stats.notebooks, s: "", l: "Notebook" },
              { v: stats.quizzes, s: "+", l: "Kuis" },
              { v: liveDatasetCount, s: "", l: "Dataset" },
            ].map((m) => (
              <div key={m.l} className="px-3 py-2.5 text-left sm:px-3.5 sm:py-3">
                <p className="font-mono text-xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-2xl">
                  <AnimatedCounter target={m.v} suffix={m.s} />
                </p>
                <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-[var(--text-secondary)]">
                  {m.l}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 mt-6 sm:mt-8 lg:col-span-6 lg:mt-0">
          <PowerShellThreeHero />
        </div>
      </section>

      {/* 2. Tech Stack Marquee */}
      <section aria-label="Teknologi ZAA'DS" className="zaa-reveal zaa-marquee-wrap space-y-2.5 overflow-hidden">
        <div className="relative overflow-hidden">
          <div className="zaa-marquee-track gap-2">
            {[...MARQUEE_ROW_1, ...MARQUEE_ROW_1].map((tag, idx) => (
              <span
                key={`r1-${idx}`}
                className="inline-flex shrink-0 items-center gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-1.5 font-mono text-xs font-medium text-[var(--text-primary)]"
              >
                <TechBrandIcon icon={tag.icon} />
                <span>{tag.label}</span>
              </span>
            ))}
          </div>
        </div>
        <div className="relative overflow-hidden">
          <div className="zaa-marquee-track-reverse gap-2">
            {[...MARQUEE_ROW_2, ...MARQUEE_ROW_2].map((tag, idx) => (
              <span
                key={`r2-${idx}`}
                className="inline-flex shrink-0 items-center gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-1.5 font-mono text-xs text-[var(--text-secondary)]"
              >
                <TechBrandIcon icon={tag.icon} />
                <span>{tag.label}</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Cara Pakai: Architectural Hairline 3-Column Strip (Clean, Zero Card Bloat) */}
      <section id="cara-pakai" className="zaa-reveal scroll-mt-24 space-y-5">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[var(--accent)]">
              Cara Pakai
            </p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-4xl">
              Mulai dalam <span className="text-[var(--accent)]">tiga langkah.</span>
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 divide-y divide-[var(--border-subtle)] overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] md:grid-cols-3 md:divide-x md:divide-y-0">
          {[
            { num: "01", title: "Daftar Akun", href: "/auth?mode=signup" },
            { num: "02", title: "Ikuti Panduan", href: "/onboarding" },
            { num: "03", title: "Mulai Praktik", href: "/workspace" },
          ].map((s, idx) => (
            <Link
              key={s.num}
              href={s.href.startsWith("/auth") ? s.href : resolveHref(s.href)}
              style={{ transitionDelay: `${idx * 70}ms` }}
              className="zaa-reveal-item group flex min-h-[124px] flex-col justify-between p-6 transition-colors duration-200 hover:bg-[var(--bg-subtle)]/60 sm:min-h-[152px] sm:p-7"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold tracking-widest text-[var(--accent)]">
                  STEP {s.num}
                </span>
                <ArrowUpRight className="h-4 w-4 text-[var(--text-secondary)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent)]" />
              </div>
              <h3 className="mt-6 text-xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-2xl">
                {s.title}
              </h3>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. Fitur Utama: Architectural 2x2 Hairline Matrix (Clean Technical Aesthetic) */}
      <section id="fitur" className="zaa-reveal zaa-section-lazy scroll-mt-24 space-y-5">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[var(--accent)]">
            Fitur Utama
          </p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-4xl">
            Semua dalam satu ruang.
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--border-subtle)] sm:grid-cols-2">
          {focusModules.map((c, idx) => {
            const Icon = c.icon;
            return (
              <Link
                key={c.href}
                href={resolveHref(c.href)}
                style={{ transitionDelay: `${idx * 60}ms` }}
                className="zaa-reveal-item group flex min-h-[144px] flex-col justify-between bg-[var(--bg-surface)] p-6 transition-colors duration-200 hover:bg-[var(--bg-subtle)]/55 sm:min-h-[168px] sm:p-8"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 text-[var(--text-secondary)]">
                    <Icon className="h-4 w-4 text-[var(--accent)]" />
                    <span className="font-mono text-[11px] font-semibold tracking-wider">
                      {c.code} · {c.meta}
                    </span>
                  </div>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--text-secondary)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent)]" />
                </div>
                <h3 className="mt-8 text-xl font-extrabold tracking-tight transition-colors group-hover:text-[var(--accent)] sm:text-2xl">
                  {c.title}
                </h3>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 5. Kurikulum Singkat: Hairline 4-Stage Roadmap Strip */}
      <section id="kurikulum-singkat" className="zaa-reveal zaa-section-lazy scroll-mt-24 space-y-5">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[var(--accent)]">
            Kurikulum Singkat
          </p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-4xl">
            4 tahap, 1 tahun.
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--border-subtle)] lg:grid-cols-4">
          {KURIKULUM_SINGKAT.map((k, idx) => (
            <div
              key={k.num}
              style={{ transitionDelay: `${idx * 65}ms` }}
              className="zaa-reveal-item flex min-h-[132px] flex-col justify-between bg-[var(--bg-surface)] p-4 sm:min-h-[154px] sm:p-6"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                  <span className="font-bold text-[var(--accent)]">Fase {k.num}</span>
                  <span className="text-[10px] text-[var(--text-secondary)]">{k.weeks}</span>
                </div>
                <div className="h-0.5 w-full bg-[var(--border-subtle)]">
                  <div className="h-full bg-[var(--accent)]" style={{ width: `${k.pct}%` }} />
                </div>
              </div>
              <h3 className="mt-6 text-lg font-extrabold leading-tight tracking-tight sm:text-xl">
                {k.title}
              </h3>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Clean Bottom CTA */}
      <section className="zaa-reveal flex flex-col items-start justify-between gap-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:flex-row sm:items-center sm:p-10">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-[var(--accent)]">
            ZAA&apos;DS · Open Source MIT
          </p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-4xl">
            Siap mulai?
          </h2>
        </div>

        <div className="flex w-full flex-wrap items-center gap-2.5 sm:w-auto">
          {authUser ? (
            <Link
              href="/workspace"
              className="zaa-sheen-btn inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-white transition hover:opacity-95 sm:flex-none"
            >
              <FolderGit2 className="h-4 w-4" />
              <span>Masuk ke Workspace</span>
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          ) : (
            <>
              <Link
                href="/auth?mode=signup"
                className="zaa-sheen-btn inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white transition hover:opacity-95 sm:flex-none"
              >
                <UserPlus className="h-4 w-4 shrink-0" />
                <span>Daftar Akun</span>
              </Link>
              <Link
                href="/auth"
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-5 py-3 text-sm font-semibold transition hover:border-[var(--accent)] sm:flex-none"
              >
                <LogIn className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                <span>Masuk</span>
              </Link>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
