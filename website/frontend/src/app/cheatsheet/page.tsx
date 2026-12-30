import type { Metadata } from "next";

export const metadata: Metadata = {
  title: 'Cheatsheet Sintaks Berwarna Python, Pandas, ML & SQL',
  description: 'Contekan cepat sintaks Python, NumPy, Pandas, Matplotlib, Scikit Learn, dan SQL berwarna untuk latihan harian.',
  alternates: { canonical: 'https://zaa-ds.vercel.app/cheatsheet' },
  openGraph: { title: 'Cheatsheet Sintaks Berwarna Python, Pandas, ML & SQL | ZAA\'DS', description: 'Contekan cepat sintaks Python, NumPy, Pandas, Matplotlib, Scikit Learn, dan SQL berwarna untuk latihan harian.', url: 'https://zaa-ds.vercel.app/cheatsheet' },
};

import { getDocContent } from "@/lib/content";
import { MarkdownViewer } from "@/components/MarkdownViewer";

export default function CheatsheetPage() {
  const doc = getDocContent(["06-cheatsheet"]);
  return (
    <div className="space-y-4">
      <article className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
        <MarkdownViewer content={doc?.markdown || "# Cheatsheet"} />
      </article>
    </div>
  );
}
