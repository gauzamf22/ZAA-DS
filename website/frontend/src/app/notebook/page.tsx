import type { Metadata } from "next";

export const metadata: Metadata = {
  title: 'Notebook Lab Interaktif (44+ Notebook Pemula sampai Lanjut)',
  description: 'Jalankan 44+ notebook Data Science, EDA Pemula, RFM Menengah, Web Scraping Colab, SQL Migrasi MySQL & Graph, Satria Data BDC 2026, GBDT, PCD, CV, DL, dan RAG.',
  alternates: { canonical: 'https://zaa-ds.vercel.app/notebook' },
  openGraph: { title: 'Notebook Lab Interaktif (44+ Notebook) | ZAA\'DS', description: 'Jalankan 44+ notebook Data Science, EDA Pemula, RFM Menengah, Web Scraping Colab, SQL Migrasi MySQL & Graph, Satria Data BDC 2026, GBDT, PCD, CV, DL, dan RAG.', url: 'https://zaa-ds.vercel.app/notebook' },
};

import Link from "next/link";
import { Code2, Flame, Sparkles } from "lucide-react";
import { getAllNotebooks } from "@/lib/content";

export default function NotebookIndexPage() {
  const all = getAllNotebooks();
  const wajib = all.filter((n) => n.group === "wajib");
  const opsional = all.filter((n) => n.group === "opsional");
  const advanced = all.filter((n) => n.group === "advanced");

  const renderGroup = (heading: string, desc: string, items: typeof all, badgeColor: string) => (
    <section className="space-y-3">
      <div>
        <h2 className="text-lg font-bold">{heading}</h2>
        <p className="text-xs text-[var(--text-secondary)]">{desc}</p>
      </div>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {items.map((nb, idx) => (
          <Link
            key={nb.id}
            href={`/notebook/${nb.slugParts.join("/")}`}
            className="group flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 transition hover:border-[var(--accent)]"
          >
            <div>
              <div className="flex items-center justify-between text-xs">
                <span className={`rounded px-2 py-0.5 font-mono font-semibold ${badgeColor}`}>
                  #{String(idx + 1).padStart(2, "0")} | {nb.group.toUpperCase()}
                </span>
                {nb.isAraMode && (
                  <span className="inline-flex items-center gap-0.5 rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                    <Flame className="h-3 w-3" /> Lomba
                  </span>
                )}
              </div>
              <h3 className="mt-2 text-sm font-bold group-hover:text-[var(--accent)]">{nb.title}</h3>
              <p className="mt-1 truncate font-mono text-[11px] text-[var(--text-secondary)]">{nb.relPath}</p>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-[var(--border-subtle)] pt-2 text-[11px] text-[var(--text-secondary)]">
              <span className="inline-flex items-center gap-1 font-mono">
                <Code2 className="h-3.5 w-3.5" />
                {nb.codeCells} code | {nb.markdownCells} markdown
              </span>
              <span className="font-semibold text-[var(--accent)]">Buka Lab</span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Notebook Lab Interaktif ({all.length} Notebook: Pemula, Menengah & Lanjut)</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Seluruh 28 notebook inti (22 wajib + 6 opsional) ditambah {advanced.length} notebook praktik Pemula, Menengah, dan Lanjut (EDA Kedai Kopi, Regresi Nilai, RFM Clustering, Web Scraping Colab, SQL Migrasi MySQL/FD/Graph, Satria Data BDC 2026 E-Waste, XGBoost/SHAP/Optuna, PCD, CV, DL, dan RAG).
          </p>
        </div>
        <Link
          href="/workspace"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-2 text-xs font-semibold text-white hover:opacity-90"
        >
          <Code2 className="h-4 w-4" />
          <span>Buat Notebook & Folder Baru</span>
        </Link>
      </div>

      {renderGroup(
        `Notebook Wajib (${wajib.length})`,
        "Selesaikan berurutan satu per satu dari 00 sampai 21. Setiap notebook dilengkapi kuis 5 soal, Variable Inspector, dan AI Tutor.",
        wajib,
        "bg-[var(--accent)]/12 text-[var(--accent)]"
      )}
      {renderGroup(
        `Notebook Opsional Materi Lanjut (${opsional.length})`,
        "Implementasi algoritma dari nol (ML NumPy, Bayesian A/B, Attention NumPy, Recommender, Causal DiD, Image Enhancement).",
        opsional,
        "bg-amber-500/15 text-amber-700 dark:text-amber-300"
      )}
      <div className="flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-3 text-xs">
        <Sparkles className="h-4 w-4 text-[var(--accent)]" />
        <span>
          Bagian di bawah ini adalah <b>9 Notebook Praktik Advanced Bonus</b> yang memadukan dataset Kaggle nyata, citra PCD & CV, GPU RTX 4050, DuckDB Parquet, dan MLOps.
        </span>
      </div>
      {renderGroup(
        `Notebook Praktik Advanced & GPU (${advanced.length})`,
        "Latihan XGBoost/LightGBM/CatBoost + Optuna + SHAP, Imbalanced Calibration, NLP Maskapai, ONNX & Drift, Transformer RoPE/LoRA, Hybrid RAG, serta Big Data Parquet 1,74 juta baris.",
        advanced,
        "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
      )}
    </div>
  );
}
