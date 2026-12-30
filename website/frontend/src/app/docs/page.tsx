import type { Metadata } from "next";

export const metadata: Metadata = {
  title: 'Dokumen Inti, 15 Deep Dive, Diagram & Handbook PDF',
  description: "Kumpulan 15 dokumen inti, 15 bahasan mendalam, 15 diagram arsitektur, dan PDF Handbook lengkap kurikulum ZAA'DS.",
  alternates: { canonical: 'https://zaa-ds.vercel.app/docs' },
  openGraph: { title: 'Dokumen Inti, 15 Deep Dive, Diagram & Handbook PDF | ZAA\'DS', description: "Kumpulan 15 dokumen inti, 15 bahasan mendalam, 15 diagram arsitektur, dan PDF Handbook lengkap kurikulum ZAA'DS.", url: 'https://zaa-ds.vercel.app/docs' },
};

import Link from "next/link";
import { Download, FileText, Image as ImageIcon } from "lucide-react";
import { getAllDocs, getDiagramsList } from "@/lib/content";

export default function DocsIndexPage() {
  const docs = getAllDocs();
  const inti = docs.filter((d) => d.group === "inti");
  const deep = docs.filter((d) => d.group === "deep-dive");
  const diagrams = getDiagramsList();

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Dokumentasi 100% Asli, 15 Deep Dive, dan 15 Diagram</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Seluruh dokumen teori, peta belajar, strategi Lomba, glosarium, cheatsheet, 15 deep dive, dan PDF Handbook lengkap.
          </p>
        </div>
        <a
          href="/ds-runtime/docs/pdf/Belajar_Data_Science_1_Tahun.pdf"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white"
        >
          <Download className="h-4 w-4" />
          <span>Unduh PDF Handbook Lengkap</span>
        </a>
      </div>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">Dokumen Inti ({inti.length})</h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {inti.map((d) => (
            <Link
              key={d.slug}
              href={`/docs/${d.slug}`}
              className="flex items-start gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 hover:border-[var(--accent)]"
            >
              <FileText className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" />
              <div>
                <p className="text-sm font-bold">{d.title}</p>
                <p className="mt-0.5 font-mono text-[11px] text-[var(--text-secondary)]">docs/{d.slug}.md</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold">Deep Dive Materi Tambahan ({deep.length})</h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {deep.map((d) => (
            <Link
              key={d.slug}
              href={`/docs/${d.slug}`}
              className="flex items-start gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 hover:border-[var(--accent)]"
            >
              <FileText className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <div>
                <p className="text-sm font-bold">{d.title}</p>
                <p className="mt-0.5 font-mono text-[11px] text-[var(--text-secondary)]">docs/{d.slug}.md</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="inline-flex items-center gap-2 text-lg font-bold">
          <ImageIcon className="h-5 w-5 text-[var(--accent)]" />
          <span>Galeri 15 Diagram Konsep (PNG & SVG)</span>
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {diagrams.map((img) => (
            <div key={img.file} className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
              <div className="bg-white p-3">
                <img src={`/ds-runtime/docs/assets/${img.file}`} alt={img.title} loading="lazy" className="h-44 w-full object-contain" />
              </div>
              <div className="flex items-center justify-between border-t border-[var(--border-subtle)] px-3.5 py-2.5 text-xs">
                <span className="font-semibold">{img.title}</span>
                <a
                  href={`/ds-runtime/docs/assets/${img.file}`}
                  target="_blank"
                  rel="noreferrer"
                  className="font-mono text-[var(--accent)] hover:underline"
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
