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
