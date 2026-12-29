import { getSharedJson } from "@/lib/content";
import { MlopsHub, type MlopsModule } from "@/components/MlopsHub";

export default function MlopsPage() {
  const data = getSharedJson<{
    title: string;
    subtitle: string;
    architecture_mermaid: string;
    modules: MlopsModule[];
  }>("mlops-guides.json");
  return (
    <MlopsHub
      title={data.title}
      subtitle={data.subtitle}
      architectureMermaid={data.architecture_mermaid}
      modules={data.modules}
    />
  );
}
