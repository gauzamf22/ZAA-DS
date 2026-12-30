import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllNotebooks, getNotebookQuiz, getSharedJson, loadNotebookJson } from "@/lib/content";
import { KaggleNotebookWorkbench } from "@/components/KaggleNotebookWorkbench";

export function generateStaticParams() {
  return getAllNotebooks().map((n) => ({ slug: n.slugParts }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string[] }> }): Promise<Metadata> {
  const { slug } = await params;
  const loaded = loadNotebookJson(slug);
  if (!loaded) return { title: "Notebook Lab" };
  const meta = getAllNotebooks().find((n) => n.relPath === loaded.relPath);
  const title = meta?.title || loaded.relPath;
  const canonical = `https://zaa-ds.vercel.app/notebook/${slug.join("/")}`;
  return {
    title: `${title} (Notebook Interaktif)`,
    description: `Jalankan notebook Python ${title} langsung di browser atau GPU lokal, lengkap dengan Variable Inspector, kuis, dan AI Tutor ZAA'DS.`,
    alternates: { canonical },
    openGraph: { title: `${title} | ZAA'DS`, url: canonical },
  };
}

export default async function NotebookDetailPage({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  const loaded = loadNotebookJson(slug);
  if (!loaded) notFound();

  const meta = getAllNotebooks().find((n) => n.relPath === loaded.relPath);
  const quiz = getNotebookQuiz(loaded.relPath);
  const dsCatalog = getSharedJson<{ datasets: Array<{ id: string; title: string; path: string; format: string }> }>(
    "datasets-catalog.json"
  );

  return (
    <KaggleNotebookWorkbench
      relPath={loaded.relPath}
      title={meta?.title || loaded.relPath}
      initialNotebook={loaded.notebook as never}
      quizQuestions={quiz}
      datasets={dsCatalog.datasets}
    />
  );
}
