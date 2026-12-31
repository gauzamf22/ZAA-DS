"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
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
  { num: "01", title: "Python & SQL", weeks: "Minggu 01 s.d. 14" },
  { num: "02", title: "ML & Tabular", weeks: "Minggu 15 s.d. 30" },
  { num: "03", title: "Big Data & MLOps", weeks: "Minggu 31 s.d. 44" },
  { num: "04", title: "CV, DL & LLM", weeks: "Minggu 45 s.d. 57" },
];

function AnimatedCounter({ target, suffix = "" }: { target: number; suffix?: string }) {
  const [val, setVal] = useState(target);

  useEffect(() => {
    let raf = 0;
    const duration = 750;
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

  // Update otomatis jumlah dataset di Landing Page langsung dari live API backend (termasuk dataset kompetisi baru dari Admin)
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
            hostedCount = c.competitions.filter((x: { has_train?: boolean; has_test?: boolean }) => x.has_train || x.has_test).length;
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

  const focusCards = [
    {
      title: "Kurikulum 57 Minggu",
      tag: `${stats.meetings} Pertemuan`,
      href: "/kurikulum",
      icon: GraduationCap,
    },
    {
      title: "Workspace & Notebook",
      tag: `${stats.notebooks} Modul`,
      href: "/workspace",
      icon: Code2,
    },
    {
      title: "SQL & Big Data",
      tag: `${stats.sqlChallenges} Tantangan`,
      href: "/sql",
      icon: Database,
    },
    {
      title: "AI Tutor Gratis",
      tag: "5 Lapis",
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

      {/* 1. Hero Section: Clean, Focused, Proportional di Mobile, Tablet, & Desktop */}
      <section className="relative overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:rounded-3xl sm:p-8 lg:grid lg:grid-cols-12 lg:items-center lg:gap-10 lg:p-10">
        <div
          aria-hidden="true"
          className="zaa-drift-slow pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[var(--accent)]/12 blur-3xl"
        />

        <div className="relative z-10 space-y-5 sm:space-y-6 lg:col-span-6">
          <span className="inline-flex max-w-full items-center gap-2 rounded-full border border-[var(--accent)]/30 bg-[var(--accent)]/10 px-3 py-1 text-[11px] font-semibold text-[var(--accent)] sm:px-3.5 sm:text-xs">
            <span className="zaa-halo h-2 w-2 shrink-0 rounded-full bg-[var(--accent)]" />
            <Terminal className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">ZAA&apos;DS · From Beginner to Advanced</span>
          </span>

          <h1 className="text-[2.45rem] font-extrabold leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
            Belajar
            <br />
            <span className="text-[var(--accent)]">Data Science.</span>
          </h1>

          <p
            data-no-translate="true"
            className="font-mono text-lg font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl"
          >
            <span className="text-[var(--accent)]">&gt;</span> Larp It Till You Learn It
          </p>

          <div className="grid grid-cols-2 gap-2.5 pt-1 sm:flex sm:flex-wrap sm:gap-3">
            {authUser ? (
              <Link
                href="/workspace"
                className="zaa-sheen-btn col-span-2 inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:col-span-1"
              >
                <FolderGit2 className="h-4 w-4" />
                <span>Masuk ke Workspace</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  href="/auth?mode=signup"
                  className="zaa-sheen-btn inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:px-6"
                >
                  <UserPlus className="h-4 w-4 shrink-0" />
                  <span>Daftar Akun</span>
                  <ArrowRight className="hidden h-4 w-4 sm:inline" />
                </Link>
                <Link
                  href="/auth"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3 text-sm font-semibold transition hover:-translate-y-0.5 hover:border-[var(--accent)] sm:px-5"
                >
                  <LogIn className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                  <span>Masuk</span>
                </Link>
              </>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-1 sm:grid-cols-4 sm:gap-3 sm:pt-2">
            {[
              { v: stats.meetings, s: "", l: "Minggu" },
              { v: stats.notebooks, s: "", l: "Notebook" },
              { v: stats.quizzes, s: "+", l: "Kuis" },
              { v: liveDatasetCount, s: "", l: "Dataset" },
            ].map((m) => (
              <div
                key={m.l}
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2.5 text-center transition hover:border-[var(--accent)]/60 sm:px-4 sm:py-3"
              >
                <p className="font-mono text-xl font-extrabold text-[var(--accent)] sm:text-2xl">
                  <AnimatedCounter target={m.v} suffix={m.s} />
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-[var(--text-secondary)] sm:text-xs">{m.l}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 mt-6 sm:mt-8 lg:col-span-6 lg:mt-0">
          <PowerShellThreeHero />
        </div>
      </section>

      {/* 2. Smooth Brand Logo Marquee */}
      <section aria-label="Teknologi ZAA'DS" className="zaa-reveal zaa-marquee-wrap space-y-2.5 overflow-hidden">
        <div className="relative overflow-hidden">
          <div className="zaa-marquee-track gap-2.5">
            {[...MARQUEE_ROW_1, ...MARQUEE_ROW_1].map((tag, idx) => (
              <span
                key={`r1-${idx}`}
                className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)]"
              >
                <TechBrandIcon icon={tag.icon} />
                <span>{tag.label}</span>
              </span>
            ))}
          </div>
        </div>
        <div className="relative overflow-hidden">
          <div className="zaa-marquee-track-reverse gap-2.5">
            {[...MARQUEE_ROW_2, ...MARQUEE_ROW_2].map((tag, idx) => (
              <span
                key={`r2-${idx}`}
                className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-medium text-[var(--text-secondary)]"
              >
                <TechBrandIcon icon={tag.icon} />
                <span>{tag.label}</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Cara Pakai 3 Langkah (Kartu Besar, Angka Besar, Teks Singkat) */}
      <section id="cara-pakai" className="zaa-reveal scroll-mt-24 space-y-6 sm:space-y-8">
        <div className="text-center">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">
            Cara Pakai
          </p>
          <h2 className="mt-2 text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            Mulai dalam
            <br />
            <span className="text-[var(--accent)]">tiga langkah.</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:gap-5 md:grid-cols-3">
          {[
            { num: "01", title: "Daftar Akun", href: "/auth?mode=signup" },
            { num: "02", title: "Ikuti Panduan", href: "/onboarding" },
            { num: "03", title: "Mulai Praktik", href: "/workspace" },
          ].map((s, idx) => (
            <Link
              key={s.num}
              href={s.href.startsWith("/auth") ? s.href : resolveHref(s.href)}
              style={{ transitionDelay: `${idx * 80}ms` }}
              className="zaa-reveal-item group flex min-h-[144px] flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[var(--accent)] hover:shadow-lg sm:min-h-[200px] sm:rounded-3xl sm:p-8 lg:min-h-[230px]"
            >
              <span className="font-mono text-4xl font-extrabold text-[var(--accent)]/80 transition group-hover:text-[var(--accent)] sm:text-5xl lg:text-6xl">
                {s.num}
              </span>
              <div className="mt-4 flex items-end justify-between gap-3">
                <h3 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{s.title}</h3>
                <ArrowRight className="h-5 w-5 shrink-0 text-[var(--accent)] transition-transform group-hover:translate-x-1 sm:h-6 sm:w-6" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. 4 Kartu Besar Fokus (Hanya 1 sampai 4 Kata Per Kartu, Lega & Jelas) */}
      <section id="fitur" className="zaa-reveal zaa-section-lazy scroll-mt-24 space-y-6">
        <div className="text-center">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">
            Fitur Utama
          </p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-5xl">
            Semua dalam satu ruang.
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-5">
          {focusCards.map((c, idx) => {
            const Icon = c.icon;
            return (
              <Link
                key={c.href}
                href={resolveHref(c.href)}
                style={{ transitionDelay: `${idx * 70}ms` }}
                className="zaa-reveal-item group flex min-h-[148px] flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[var(--accent)] hover:shadow-lg sm:min-h-[184px] sm:rounded-3xl sm:p-8"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--accent)]/12 text-[var(--accent)] transition-transform duration-300 group-hover:scale-110 sm:h-12 sm:w-12">
                    <Icon className="h-5 w-5 sm:h-6 sm:w-6" />
                  </div>
                  <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1 font-mono text-[11px] font-semibold text-[var(--text-secondary)] sm:text-xs">
                    {c.tag}
                  </span>
                </div>
                <div className="mt-6 flex items-end justify-between gap-3 sm:mt-8">
                  <h3 className="text-xl font-extrabold tracking-tight transition group-hover:text-[var(--accent)] sm:text-3xl">
                    {c.title}
                  </h3>
                  <ArrowRight className="h-5 w-5 shrink-0 text-[var(--accent)] transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 5. Kurikulum Singkat (Grid 2x2 Mobile/Tablet, 4x1 Desktop) */}
      <section id="kurikulum-singkat" className="zaa-reveal zaa-section-lazy scroll-mt-24 space-y-6">
        <div className="text-center">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">
            Kurikulum Singkat
          </p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-5xl">
            4 tahap, 1 tahun.
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {KURIKULUM_SINGKAT.map((k, idx) => (
            <div
              key={k.num}
              style={{ transitionDelay: `${idx * 75}ms` }}
              className="zaa-reveal-item flex min-h-[136px] flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 transition hover:-translate-y-1 hover:border-[var(--accent)]/70 sm:min-h-[168px] sm:rounded-3xl sm:p-6"
            >
              <div className="flex flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between">
                <span className="font-mono text-xs font-bold text-[var(--accent)] sm:text-sm">Fase {k.num}</span>
                <span className="font-mono text-[10px] text-[var(--text-secondary)] sm:text-[11px]">{k.weeks}</span>
              </div>
              <h3 className="mt-5 text-lg font-extrabold leading-tight tracking-tight sm:mt-8 sm:text-2xl">{k.title}</h3>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Clean Bottom CTA */}
      <section className="zaa-reveal rounded-2xl border border-[var(--accent)]/35 bg-[var(--bg-surface)] px-5 py-10 text-center sm:rounded-3xl sm:px-10 sm:py-14">
        <h2 className="text-3xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
          Siap mulai?
        </h2>
        <div className="mx-auto mt-6 grid max-w-sm grid-cols-2 gap-2.5 sm:flex sm:max-w-none sm:flex-wrap sm:items-center sm:justify-center sm:gap-3">
          {authUser ? (
            <Link
              href="/workspace"
              className="zaa-sheen-btn col-span-2 inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <FolderGit2 className="h-4 w-4" />
              <span>Masuk ke Workspace</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          ) : (
            <>
              <Link
                href="/auth?mode=signup"
                className="zaa-sheen-btn inline-flex items-center justify-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:px-6"
              >
                <UserPlus className="h-4 w-4 shrink-0" />
                <span>Daftar Akun</span>
                <ArrowRight className="hidden h-4 w-4 sm:inline" />
              </Link>
              <Link
                href="/auth"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-3 text-sm font-semibold transition hover:border-[var(--accent)] sm:px-5"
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
