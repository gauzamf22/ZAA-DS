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
import { getAllDocs, getAllMeetings, getAllNotebooks, getSharedJson } from "@/lib/content";

export default function HomePage() {
  const meetings = getAllMeetings();
  const notebooks = getAllNotebooks();
  const docs = getAllDocs();
  const datasets = getSharedJson<{ total: number }>("datasets-catalog.json");
  const github = getSharedJson<{ total: number }>("github-ai-ml-catalog.json");
  const sqlCh = getSharedJson<{ challenges: unknown[] }>("sql-challenges.json");

  const stats = [
    { label: "Pertemuan Kurikulum", value: `${meetings.length} Minggu`, sub: "15 bulan + 285 soal kuis", href: "/kurikulum", icon: GraduationCap },
    { label: "Notebook Interaktif", value: `${notebooks.length} Notebook`, sub: "22 wajib, 6 opsional, 7 advanced", href: "/notebook", icon: Code2 },
    { label: "Dataset Hub Kaggle", value: `${datasets.total} Dataset`, sub: "8 asli, 9 Kaggle, 2 Big Data Parquet", href: "/datasets", icon: HardDrive },
    { label: "SQL Studio & Big Data", value: `${sqlCh.challenges.length} Tantangan`, sub: "20 query Q01 s.d. Q20 + DuckDB", href: "/sql", icon: Database },
    { label: "Kuis Pilihan Ganda", value: "460 Soal", sub: "5 soal/pertemuan + 5/notebook + mastery", href: "/kurikulum", icon: Trophy },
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
      title: "Simulasi Kompetisi Lomba & 12 Studi Kasus",
      desc: "Latih alur tabular anti leakage, optimasi threshold biaya, XGBoost/LightGBM/CatBoost, dan rekam skor ke Leaderboard pribadi.",
      href: "/kasus",
      cta: "Buka Arena Kompetisi",
    },
    {
      step: "Langkah 04",
      title: "AI & ML Full Maxing, GPU RTX 4050, dan MLOps",
      desc: "Lanjut ke Fase 14 sampai 20: PyTorch GPU, Transformer RoPE/GQA, LoRA/GRPO, Hybrid RAG, Agents, Big Data, dan deploy Hugging Face Spaces.",
      href: "/ai-ml-mastery",
      cta: "Buka Jalur Full Maxing",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header Editorial Bersih */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl space-y-3">
            <span className="inline-block rounded-full bg-[var(--accent)]/12 px-3 py-1 font-mono text-xs font-semibold text-[var(--accent)]">
              Workbench Pribadi | 100% Sumber belajar-data-science
            </span>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Belajar Data Science, SQL, Big Data, Machine Learning, sampai AI Modern dari Nol
            </h1>
            <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
              Seluruh 57 pertemuan kurikulum 1 tahun, 28 notebook asli ditambah 7 notebook advanced, 30+ dokumen dan diagram, 19 dataset (termasuk Kaggle dan 1,74 juta baris Big Data Parquet), serta AI Tutor OVHcloud gratis tersedia dalam satu ruang kerja setara Kaggle yang terhubung langsung ke backend FastAPI GPU RTX 4050.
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
                href="/notebook/notebooks/00_mulai_di_sini"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2 font-semibold hover:border-[var(--accent)]"
              >
                <Code2 className="h-4 w-4 text-[var(--accent)]" />
                <span>Buka Notebook 00</span>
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
        </div>
      </section>

      {/* Statistik Materi */}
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

      {/* Alur 4 Langkah */}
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

      {/* Akses Cepat Modul Lanjutan */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Link href="/algoritma" className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 hover:border-[var(--accent)]">
          <Brain className="h-5 w-5 text-[var(--accent)]" />
          <h3 className="mt-2 text-sm font-bold">Algoritma & Arsitektur</h3>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">XGBoost, LightGBM, CatBoost, SHAP, Optuna, CNN, Transformer, dan GRPO.</p>
        </Link>
        <Link href="/bigdata" className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 hover:border-[var(--accent)]">
          <Flame className="h-5 w-5 text-amber-600" />
          <h3 className="mt-2 text-sm font-bold">Big Data & GPU Lab</h3>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">Parquet 1,74 juta baris, Polars LazyFrame, DuckDB, dan tuning GPU RTX 4050.</p>
        </Link>
        <Link href="/mlops" className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 hover:border-[var(--accent)]">
          <Server className="h-5 w-5 text-[var(--accent)]" />
          <h3 className="mt-2 text-sm font-bold">MLOps & HF Spaces</h3>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">ONNX, FastAPI, Docker, deploy gratis Hugging Face Spaces, dan PSI drift.</p>
        </Link>
        <Link href="/docs" className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 hover:border-[var(--accent)]">
          <Layers className="h-5 w-5 text-[var(--accent)]" />
          <h3 className="mt-2 text-sm font-bold">Dokumen & Diagram ({docs.length})</h3>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">15 dokumen inti, 15 deep dive, 15 diagram visual, dan PDF Handbook.</p>
        </Link>
      </section>
    </div>
  );
}
