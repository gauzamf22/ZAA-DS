import { getSharedJson } from "@/lib/content";
import { BigDataHub, type BigDataModule } from "@/components/BigDataHub";

export default function BigDataPage() {
  const data = getSharedJson<{
    title: string;
    subtitle: string;
    architecture_mermaid: string;
    modules: BigDataModule[];
  }>("bigdata-guides.json");
  return (
    <BigDataHub
      title={data.title}
      subtitle={data.subtitle}
      architectureMermaid={data.architecture_mermaid}
      modules={data.modules}
    />
  );
}
