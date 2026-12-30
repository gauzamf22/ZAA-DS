import type { Metadata } from "next";

export const metadata: Metadata = {
  title: 'Kompetisi Lomba DS & 12 Studi Kasus',
  description: 'Simulasi lomba data tabular dengan evaluasi CSV Leaderboard instan (< 5 ms), 12 studi kasus industri, dan 40+ soal latihan interview.',
  alternates: { canonical: 'https://zaa-ds.vercel.app/kasus' },
  openGraph: { title: 'Kompetisi Lomba DS & 12 Studi Kasus | ZAA\'DS', description: 'Simulasi lomba data tabular dengan evaluasi CSV Leaderboard instan (< 5 ms), 12 studi kasus industri, dan 40+ soal latihan interview.', url: 'https://zaa-ds.vercel.app/kasus' },
};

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
