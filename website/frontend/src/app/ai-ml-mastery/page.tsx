import type { Metadata } from "next";

export const metadata: Metadata = {
  title: 'PCD, Computer Vision, Deep Learning & AI Mastery',
  description: 'Jalur lanjutan 9 fase: Pengolahan Citra Digital step by step, CV Klasik + ML, PyTorch, CV Modern, Transformer/LLM, LoRA, RAG, dan AI Agents.',
  alternates: { canonical: 'https://zaa-ds.vercel.app/ai-ml-mastery' },
  openGraph: { title: 'PCD, Computer Vision, Deep Learning & AI Mastery | ZAA\'DS', description: 'Jalur lanjutan 9 fase: Pengolahan Citra Digital step by step, CV Klasik + ML, PyTorch, CV Modern, Transformer/LLM, LoRA, RAG, dan AI Agents.', url: 'https://zaa-ds.vercel.app/ai-ml-mastery' },
};

import { getMasteryQuiz, getSharedJson } from "@/lib/content";
import { AiMlMasteryHub, type MasteryPhase } from "@/components/AiMlMasteryHub";

export default function AiMlMasteryPage() {
  const data = getSharedJson<{
    title: string;
    subtitle: string;
    roadmap_mermaid: string;
    phases: Array<Omit<MasteryPhase, "quiz">>;
  }>("ai-ml-mastery.json");

  const phases: MasteryPhase[] = data.phases.map((p) => ({
    ...p,
    quiz: getMasteryQuiz(p.id),
  }));

  return (
    <AiMlMasteryHub
      title={data.title}
      subtitle={data.subtitle}
      roadmapMermaid={data.roadmap_mermaid}
      phases={phases}
    />
  );
}
