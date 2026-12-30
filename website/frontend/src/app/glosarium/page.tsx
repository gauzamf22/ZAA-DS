import type { Metadata } from "next";

export const metadata: Metadata = {
  title: 'Glosarium Data Science & AI dengan Analogi Pemula',
  description: 'Kamus istilah Data Science, Statistika, Machine Learning, dan AI dijelaskan memakai analogi sehari hari khusus pemula.',
  alternates: { canonical: 'https://zaa-ds.vercel.app/glosarium' },
  openGraph: { title: 'Glosarium Data Science & AI dengan Analogi Pemula | ZAA\'DS', description: 'Kamus istilah Data Science, Statistika, Machine Learning, dan AI dijelaskan memakai analogi sehari hari khusus pemula.', url: 'https://zaa-ds.vercel.app/glosarium' },
};

import { getDocContent } from "@/lib/content";
import { MarkdownViewer } from "@/components/MarkdownViewer";

export default function GlosariumPage() {
  const doc = getDocContent(["05-glosarium-analogi"]);
  return (
    <div className="space-y-4">
      <article className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
        <MarkdownViewer content={doc?.markdown || "# Glosarium"} />
      </article>
    </div>
  );
}
