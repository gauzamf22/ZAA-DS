import { getSharedJson } from "@/lib/content";
import { DatasetHub, type DatasetEntry } from "@/components/DatasetHub";

export default function DatasetsPage() {
  const data = getSharedJson<{ datasets: DatasetEntry[] }>("datasets-catalog.json");
  return <DatasetHub datasets={data.datasets} />;
}
