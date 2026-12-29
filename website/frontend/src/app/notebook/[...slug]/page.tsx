import { notFound } from "next/navigation";
import { getAllNotebooks, getNotebookQuiz, getSharedJson, loadNotebookJson } from "@/lib/content";
import { KaggleNotebookWorkbench } from "@/components/KaggleNotebookWorkbench";

export function generateStaticParams() {
  return getAllNotebooks().map((n) => ({ slug: n.slugParts }));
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
