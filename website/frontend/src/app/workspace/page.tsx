import { getSharedJson } from "@/lib/content";
import { WorkspaceHub } from "@/components/WorkspaceHub";

export default function WorkspacePage() {
  const dsCatalog = getSharedJson<{ datasets: Array<{ id: string; title: string; path: string; format: string; rows?: number }> }>("datasets-catalog.json");
  return <WorkspaceHub datasets={dsCatalog.datasets || []} />;
}
