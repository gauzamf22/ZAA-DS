import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, CheckCircle2, Download, ExternalLink, FileText, Image as ImageIcon, Layers, Sparkles } from "lucide-react";
import { getAllDocs, getDiagramsList } from "@/lib/content";

export const metadata: Metadata = {
  title: "Buku Handbook PDF, Dokumen Inti, 15 Deep Dive & 15 Diagram",
  description:
    "Buku Handbook PDF ZAA'DS edisi penuh bergaya publikasi, 15 dokumen inti, 15 bahasan mendalam (deep dive), dan 15 diagram arsitektur Data Science & AI.",
  alternates: { canonical: "https://zaa-ds.vercel.app/docs" },
  openGraph: {
    title: "Buku Handbook PDF, Dokumen Inti, 15 Deep Dive & 15 Diagram | ZAA'DS",
    description:
      "Buku Handbook PDF ZAA'DS edisi penuh bergaya publikasi, 15 dokumen inti, 15 bahasan mendalam, dan 15 diagram arsitektur.",
    url: "https://zaa-ds.vercel.app/docs",
  },
};

export default function DocsIndexPage() {
  const docs = getAllDocs();
  const inti = docs.filter((d) => d.group === "inti");
  const deep = docs.filter((d) => d.group === "deep-dive");
  const diagrams = getDiagramsList();

  return (
    <div className="space-y-9">
      {/* Showcase Buku Handbook ZAA'DS (Tampilan Sampul Buku Editorial) */}
      <section className="relative overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-7">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[var(--accent)]/12 blur-3xl"
        />

        <div className="relative z-10 grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
          {/* Mockup Sampul Buku 3D Editorial */}
          <div className="flex justify-center lg:col-span-4">
            <div className="group relative w-full max-w-[260px]">
              <div className="absolute -inset-1 rounded-2xl bg-gradient-to-br from-[#2f7d57]/40 via-transparent to-emerald-900/40 blur-md transition group-hover:opacity-90" />
              <div className="relative flex aspect-[3/4] flex-col justify-between overflow-hidden rounded-xl border border-[#2f7d57]/50 bg-[#0f1318] p-5 text-white shadow-2xl transition duration-300 group-hover:-translate-y-1">
                {/* Punggung Buku Kiri */}
                <div className="absolute bottom-0 left-0 top-0 w-2.5 bg-gradient-to-r from-[#1c4b35] to-[#2f7d57]" />

                <div className="pl-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded bg-[#2f7d57]/25 px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider text-emerald-300">
                      EDISI 2026
                    </span>
                    <img src="/logo-zaads.svg" alt="ZAA'DS" width={24} height={24} className="h-6 w-6 rounded" />
                  </div>
                  <p className="mt-5 font-mono text-[10px] uppercase tracking-widest text-emerald-400">
                    ZAA&apos;DS Official Handbook
                  </p>
                  <h2 className="mt-1.5 text-xl font-extrabold leading-tight tracking-tight text-white">
                    Belajar Data Science, ML & AI Lengkap
                  </h2>
                  <p className="mt-2 text-[11px] leading-relaxed text-zinc-400">
                    From Beginner to Advanced · Kurikulum 1 Tahun + Deep Dive + 15 Diagram Arsitektur
                  </p>
                </div>

                <div className="space-y-2 border-t border-zinc-800 pl-2 pt-3">
                  <div className="grid grid-cols-3 gap-1 text-center font-mono">
                    <div className="rounded bg-zinc-900/90 py-1">
                      <p className="text-xs font-bold text-emerald-400">{inti.length}</p>
                      <p className="text-[9px] text-zinc-400">Bab Inti</p>
                    </div>
                    <div className="rounded bg-zinc-900/90 py-1">
                      <p className="text-xs font-bold text-emerald-400">{deep.length}</p>
                      <p className="text-[9px] text-zinc-400">Deep Dive</p>
                    </div>
                    <div className="rounded bg-zinc-900/90 py-1">
                      <p className="text-xs font-bold text-emerald-400">{diagrams.length}</p>
                      <p className="text-[9px] text-zinc-400">Diagram</p>
                    </div>
                  </div>
                  <p className="text-center font-mono text-[10px] text-zinc-500">
                    zaa-ds.vercel.app · MIT Open Source
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Info Buku & Tombol Unduh / Baca */}
          <div className="space-y-4 lg:col-span-8">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent)]/30 bg-[var(--accent)]/10 px-3 py-1 text-xs font-semibold text-[var(--accent)]">
              <BookOpen className="h-3.5 w-3.5" />
              <span>Buku Panduan & Dokumentasi 100% Asli</span>
            </div>

            <div>
              <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                ZAA&apos;DS Handbook: 15 Bab Inti, 15 Deep Dive, & 15 Diagram
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                Seluruh dokumen teori, peta belajar 1 tahun, strategi Lomba DS, glosarium analogi, cheatsheet sintaks, 15 bahasan mendalam, dan buku PDF Handbook edisi publikasi lengkap dengan sampul, daftar isi klikable, kode berwarna, dan 15 diagram resolusi tinggi.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2 text-xs text-[var(--text-secondary)] sm:grid-cols-2">
              {[
                "Sampul buku editorial ZAA'DS + Daftar Isi interaktif",
                "100% diperbarui ke kurikulum ZAA'DS & Lomba DS",
                "Blok kode Python & SQL berwarna + tabel rapi",
                "15 diagram arsitektur & pipeline resolusi tinggi",
              ].map((feat) => (
                <div key={feat} className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                  <span>{feat}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <a
                href="/ds-runtime/docs/pdf/Belajar_Data_Science_1_Tahun.pdf"
                download="ZAA-DS_Handbook_Data_Science_ML_AI.pdf"
                className="zaa-sheen-btn inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:opacity-95"
              >
                <Download className="h-4 w-4" />
                <span>Unduh PDF Handbook Lengkap</span>
              </a>
              <a
                href="/ds-runtime/docs/pdf/Belajar_Data_Science_1_Tahun.pdf"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2.5 text-xs font-semibold transition hover:border-[var(--accent)]"
              >
                <ExternalLink className="h-4 w-4 text-[var(--accent)]" />
                <span>Baca PDF di Browser</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Rak Bab 1: Dokumen Inti */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="inline-flex items-center gap-2 text-lg font-bold">
            <FileText className="h-5 w-5 text-[var(--accent)]" />
            <span>Bagian I · Dokumen Inti ({inti.length} Bab)</span>
          </h2>
          <span className="text-xs text-[var(--text-secondary)]">Urutan baca disarankan</span>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {inti.map((d, idx) => (
            <Link
              key={d.slug}
              href={`/docs/${d.slug}`}
              className="group flex items-start gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 transition hover:-translate-y-0.5 hover:border-[var(--accent)] hover:shadow-sm"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--accent)]/12 font-mono text-xs font-bold text-[var(--accent)]">
                {String(idx + 1).padStart(2, "0")}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-bold leading-snug group-hover:text-[var(--accent)]">{d.title}</p>
                <p className="mt-1 truncate font-mono text-[11px] text-[var(--text-secondary)]">docs/{d.slug}.md</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Rak Bab 2: 15 Deep Dive */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="inline-flex items-center gap-2 text-lg font-bold">
            <Layers className="h-5 w-5 text-amber-600 dark:text-amber-400" />
            <span>Bagian II · Deep Dive Materi Tambahan ({deep.length} Bab)</span>
          </h2>
          <span className="inline-flex items-center gap-1 text-xs text-[var(--text-secondary)]">
            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
            Pendalaman tingkat lanjut
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {deep.map((d, idx) => (
            <Link
              key={d.slug}
              href={`/docs/${d.slug}`}
              className="group flex items-start gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 transition hover:-translate-y-0.5 hover:border-[var(--accent)] hover:shadow-sm"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-500/12 font-mono text-xs font-bold text-amber-600 dark:text-amber-400">
                D{String(idx + 1).padStart(2, "0")}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-bold leading-snug group-hover:text-[var(--accent)]">{d.title}</p>
                <p className="mt-1 truncate font-mono text-[11px] text-[var(--text-secondary)]">docs/{d.slug}.md</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Galeri 15 Diagram */}
      <section className="space-y-3.5">
        <h2 className="inline-flex items-center gap-2 text-lg font-bold">
          <ImageIcon className="h-5 w-5 text-[var(--accent)]" />
          <span>Bagian III · Galeri {diagrams.length} Diagram Konsep (PNG & SVG)</span>
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {diagrams.map((img, idx) => (
            <div
              key={img.file}
              className="group overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] transition hover:border-[var(--accent)] hover:shadow-sm"
            >
              <div className="bg-white p-3">
                <img
                  src={`/ds-runtime/docs/assets/${img.file}`}
                  alt={img.title}
                  loading="lazy"
                  className="h-44 w-full object-contain transition duration-300 group-hover:scale-[1.02]"
                />
              </div>
              <div className="flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] px-3.5 py-2.5 text-xs">
                <span className="truncate font-semibold">
                  <span className="mr-1.5 font-mono text-[11px] text-[var(--accent)]">
                    #{String(idx + 1).padStart(2, "0")}
                  </span>
                  {img.title}
                </span>
                <a
                  href={`/ds-runtime/docs/assets/${img.file}`}
                  target="_blank"
                  rel="noreferrer"
                  className="shrink-0 font-mono text-[var(--accent)] hover:underline"
                >
                  Buka Penuh
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
