import { getSharedJson } from "@/lib/content";
import { ReferensiClient, type GitHubRepoEntry } from "@/components/ReferensiClient";

export default function ReferensiPage() {
  const data = getSharedJson<{ repos: GitHubRepoEntry[] }>("github-ai-ml-catalog.json");
  return <ReferensiClient repos={data.repos} />;
}
