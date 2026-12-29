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
