import { getSharedJson } from "@/lib/content";
import { AlgorithmExplorer, type AlgorithmEntry } from "@/components/AlgorithmExplorer";

export default function AlgoritmaPage() {
  const data = getSharedJson<{
    title: string;
    subtitle: string;
    categories: string[];
    algorithms: AlgorithmEntry[];
  }>("algorithms-catalog.json");
  return (
    <AlgorithmExplorer
      title={data.title}
      subtitle={data.subtitle}
      categories={data.categories}
      algorithms={data.algorithms}
    />
  );
}
