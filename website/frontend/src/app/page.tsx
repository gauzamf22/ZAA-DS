import { getAllMeetings, getAllNotebooks, getSharedJson } from "@/lib/content";
import { LandingInteractive } from "@/components/LandingInteractive";

export default function HomePage() {
  const meetings = getAllMeetings();
  const notebooks = getAllNotebooks();
  const datasets = getSharedJson<{ total: number }>("datasets-catalog.json");
  const sqlCh = getSharedJson<{ challenges: unknown[] }>("sql-challenges.json");
  const algos = getSharedJson<{ algorithms: unknown[] }>("algorithms-catalog.json");

  return (
    <LandingInteractive
      stats={{
        meetings: meetings.length,
        notebooks: notebooks.length,
        datasets: datasets.total,
        sqlChallenges: sqlCh.challenges.length,
        algorithms: algos.algorithms.length,
        quizzes: 470,
      }}
    />
  );
}
