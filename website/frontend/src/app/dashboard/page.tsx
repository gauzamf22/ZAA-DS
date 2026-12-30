import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dasbor & Peta Belajar 1 Tahun ZAA'DS",
  description: 'Ringkasan statistik kurikulum, jalur belajar 4 langkah terarah, dan pintasan cepat ke seluruh modul Data Science & AI.',
  alternates: { canonical: 'https://zaa-ds.vercel.app/dashboard' },
  openGraph: { title: "Dasbor & Peta Belajar 1 Tahun | ZAA'DS", description: "Ringkasan statistik kurikulum, jalur belajar 4 langkah terarah, dan pintasan cepat ke seluruh modul Data Science & AI.", url: "https://zaa-ds.vercel.app/dashboard" },
};

import Link from "next/link";
import {
  ArrowRight,
  Bot,
  Brain,
  Code2,
  Database,
  Flame,
  FolderGit2,
  GraduationCap,
  HardDrive,
  Layers,
  Server,
  Trophy,
} from "lucide-react";
import { getAllMeetings, getAllNotebooks, getSharedJson } from "@/lib/content";

export default function DashboardPage() {
  const meetings = getAllMeetings();
  const notebooks = getAllNotebooks();
  const datasets = getSharedJson<{ total: number }>("datasets-catalog.json");
  const github = getSharedJson<{ total: number }>("github-ai-ml-catalog.json");
  const sqlCh = getSharedJson<{ challenges: unknown[] }>("sql-challenges.json");

  const stats = [
    { label: "Pertemuan Kurikulum", value: `${meetings.length} Minggu`, sub: "15 bulan + 285 soal kuis", href: "/kurikulum", icon: GraduationCap },
    { label: "Notebook Interaktif", value: `${notebooks.length} Notebook`, sub: "22 wajib, 6 opsional, 10 advanced", href: "/notebook", icon: Code2 },
    { label: "Dataset Hub Kaggle", value: `${datasets.total} Dataset`, sub: "Lokal, Kaggle, PCD gambar, & Big Data", href: "/datasets", icon: HardDrive },
    { label: "SQL Studio & Big Data", value: `${sqlCh.challenges.length} Tantangan`, sub: "20 query Q01 s.d. Q20 + DuckDB", href: "/sql", icon: Database },
    { label: "Kuis Pilihan Ganda", value: "470 Soal", sub: "Koreksi instan hijau/merah + pembahasan", href: "/kurikulum", icon: Trophy },
    { label: "Repo GitHub AI & ML", value: `${github.total} Repo`, sub: "28 asli + 27 AI/ML Full Maxing", href: "/referensi", icon: FolderGit2 },
  ];

  const tracks = [
    {
      step: "Langkah 01",
      title: "Mulai dari Nol: Orientasi & Python",
      desc: "Buka Minggu 01 dan jalankan notebook 00_mulai_di_sini.ipynb untuk cek environment dan membaca dataset lokal pertama.",
      href: "/notebook/notebooks/00_mulai_di_sini",
      cta: "Buka Notebook 00",
    },
    {
      step: "Langkah 02",
      title: "Kuasai SQL Dasar sampai Big Data DuckDB",
      desc: "Latih 20 query rujukan Q01 sampai Q20 di belajar.db lalu uji 30 tantangan Auto Grader termasuk 1,74 juta baris Parquet.",
      href: "/sql",
      cta: "Buka SQL Studio",
    },
    {
      step: "Langkah 03",
      title: "Simulasi Lomba Tabular & 12 Studi Kasus",
      desc: "Latih alur tabular anti leakage, OOF Target Encoding, XGBoost/LightGBM/CatBoost, dan rekam skor ke Leaderboard pribadi.",
      href: "/kasus",
      cta: "Buka Arena Kompetisi",
    },
    {
      step: "Langkah 04",
      title: "PCD, Computer Vision, Deep Learning, LLM & MLOps",
      desc: "Lanjut ke Fase 12 sampai 20: Pengolahan Citra Digital, CV Klasik + ML, PyTorch GPU, Transformer RoPE/GQA, LoRA/GRPO, Hybrid RAG, Agents, dan deploy.",
      href: "/ai-ml-mastery",
      cta: "Buka Jalur Mastery",
    },
  ];

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8">
        <div className="max-w-3xl space-y-3">
          <span className="inline-block rounded-full bg-[var(--accent)]/12 px-3 py-1 font-mono text-xs font-semibold text-[var(--accent)]">
            ZAA&apos;DS Dasbor Belajar | From Beginner to Advanced
          </span>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Peta Belajar 1 Tahun Data Science, SQL, Big Data, CV, Deep Learning, & AI
          </h1>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            Seluruh 57 pertemuan kurikulum, 38 notebook interaktif, Workspace Pribadi, 470 kuis instan, 21 dataset nyata, dan AI Tutor gratis 5 lapis dalam satu ruang kerja.
          </p>
          <div className="flex flex-wrap gap-2.5 pt-1 text-sm">
            <Link
              href="/kurikulum/minggu-01-orientasi"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2 font-semibold text-white hover:opacity-90"
            >
              <span>Mulai Minggu 01</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/workspace"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2 font-semibold hover:border-[var(--accent)]"
            >
              <FolderGit2 className="h-4 w-4 text-[var(--accent)]" />
              <span>Buka Workspace Baru</span>
            </Link>
            <Link
              href="/ai-tutor"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2 font-semibold hover:border-[var(--accent)]"
            >
              <Bot className="h-4 w-4 text-[var(--accent)]" />
              <span>Tanya AI Tutor Gratis</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <Link
              key={s.label}
              href={s.href}
              className="group rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 transition hover:border-[var(--accent)]"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">{s.label}</span>
                <Icon className="h-4 w-4 text-[var(--accent)]" />
              </div>
              <p className="mt-2 font-mono text-2xl font-bold group-hover:text-[var(--accent)]">{s.value}</p>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">{s.sub}</p>
            </Link>
          );
        })}
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">Urutan Belajar Terarah (Dari Nol sampai Produksi)</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {tracks.map((t) => (
            <div key={t.step} className="flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <div>
                <span className="font-mono text-xs font-bold text-[var(--accent)]">{t.step}</span>
                <h3 className="mt-1 text-base font-bold">{t.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">{t.desc}</p>
              </div>
              <div className="mt-4">
                <Link href={t.href} className="inline-flex items-center gap-1 text-xs font-bold text-[var(--accent)] hover:underline">
                  <span>{t.cta}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Link href="/algoritma" className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 hover:border-[var(--accent)]">
          <Brain className="h-5 w-5 text-[var(--accent)]" />
          <h3 className="mt-2 text-sm font-bold">Algoritma & Rumus</h3>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">14 algoritma (GBDT, Tabular DL, CNN, Transformer) & 8 rumus statistika KaTeX.</p>
        </Link>
        <Link href="/bigdata" className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 hover:border-[var(--accent)]">
          <Flame className="h-5 w-5 text-amber-600" />
          <h3 className="mt-2 text-sm font-bold">Big Data & GPU Lab</h3>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">Parquet ZSTD, Polars vs Pandas, DuckDB OLAP, dan tuning GPU.</p>
        </Link>
        <Link href="/mlops" className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 hover:border-[var(--accent)]">
          <Server className="h-5 w-5 text-[var(--accent)]" />
          <h3 className="mt-2 text-sm font-bold">MLOps & Deploy</h3>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">ONNX, FastAPI, Docker, CI/CD, pemantauan PSI drift, dan deploy cloud.</p>
        </Link>
        <Link href="/ai-ml-mastery" className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 hover:border-[var(--accent)]">
          <Layers className="h-5 w-5 text-[var(--accent)]" />
          <h3 className="mt-2 text-sm font-bold">PCD, CV, DL & AI</h3>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">Pengolahan Citra Digital step by step, CV Klasik + ML, PyTorch, RAG, & LoRA.</p>
        </Link>
      </section>
    </div>
  );
}
