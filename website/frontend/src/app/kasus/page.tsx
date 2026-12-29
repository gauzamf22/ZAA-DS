import { getDocContent, getSharedJson } from "@/lib/content";
import { CompetitionArena } from "@/components/CompetitionArena";

export default function KasusPage() {
  const data = getSharedJson<{ competitions: never[]; cases: never[] }>("case-studies.json");
  const interviewDoc = getDocContent(["14-interview-prep"]);
  return (
    <CompetitionArena
      competitions={data.competitions}
      cases={data.cases}
      interviewMarkdown={interviewDoc?.markdown || ""}
    />
  );
}
