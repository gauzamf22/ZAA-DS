import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getAllDocs, getDocContent } from "@/lib/content";
import { MarkdownViewer } from "@/components/MarkdownViewer";
import { AiAssistantPanel } from "@/components/AiAssistantPanel";

export function generateStaticParams() {
  const docs = getAllDocs().map((d) => ({ slug: d.slug.split("/") }));
  docs.push({ slug: ["README"] });
  return docs;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string[] }> }): Promise<Metadata> {
  const { slug } = await params;
  const doc = getDocContent(slug);
  if (!doc) return { title: "Dokumen Materi" };
  const canonical = `https://zaa-ds.vercel.app/docs/${slug.join("/")}`;
  return {
    title: doc.title,
    description: `Panduan lengkap ${doc.title} dalam kurikulum Data Science, Machine Learning, CV, Deep Learning, dan AI ZAA'DS.`,
    alternates: { canonical },
    openGraph: { title: `${doc.title} | ZAA'DS`, url: canonical },
  };
}

export default async function DocDetailPage({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  const doc = getDocContent(slug);
  if (!doc) notFound();

  return (
    <div className="space-y-5">
      <Link href="/docs" className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent)] hover:underline">
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Kembali ke Daftar Dokumen</span>
      </Link>
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <article className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 xl:col-span-8">
          <MarkdownViewer content={doc.markdown} />
        </article>
        <aside className="xl:col-span-4">
          <div className="sticky top-20">
            <AiAssistantPanel
              title="AI Tutor Dokumen Ini"
              compact
              activeContext={{ page: doc.title, dataset: doc.markdown.slice(0, 2000) }}
            />
          </div>
        </aside>
      </div>
    </div>
  );
}
